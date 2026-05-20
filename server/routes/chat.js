import express from "express";
import { generateReply } from "../services/aiService.js";
import { updateMemory, readDB, writeDB } from "../services/memoryService.js";
import { runLearningEngine } from "../services/learningEngine.js";
import fs from "fs";
import path from "path";

const router = express.Router();

let messageCount = 0;

/**
 * 🧠 Mood detection (improved + context aware)
 */
function detectMood(reply, persona, history = []) {
  const text = reply.toLowerCase();
  const recentUser =
    history.slice(-1)[0]?.content?.toLowerCase() || "";

  const combined = text + " " + recentUser;

  // emotional triggers (higher priority first)
  if (combined.includes("haha") || combined.includes("lol"))
    return "playful";

  if (combined.includes("?") || combined.includes("why"))
    return "curious";

  if (
    combined.includes("sorry") ||
    combined.includes("don't worry") ||
    combined.includes("it's okay")
  )
    return "soft";

  if (
    combined.includes("hmm") ||
    combined.includes("...") ||
    combined.includes("maybe")
  )
    return "calm";

  // fallback based on persona tone
  if (persona?.tone?.includes("playful")) return "playful";

  return "neutral";
}

router.post("/", async (req, res) => {
  const { message, history } = req.body;

  const db = readDB();

  // 🧠 long-term memory injection
  const profile = {
    ...(db.profile || {}),
    summary: db.summary,
    facts: db.facts
  };

  // 🎭 load persona
  const personaPath = path.resolve("personas", "Aria.json");
  const persona = JSON.parse(fs.readFileSync(personaPath, "utf-8"));

  console.log("🎭 Persona loaded:", persona.name);

  // 🤖 generate response
  const reply = await generateReply(
    message,
    history,
    profile,
    persona
  );

  // 🧠 detect emotional state
  const mood = detectMood(reply, persona, history);

  // 💾 update memory (conversation log)
  await updateMemory(message, reply);

  // 🧠 persist emotion (IMPORTANT FIX)
  db.profile = {
    ...(db.profile || {}),
    emotion: {
      state: mood,
      intensity: db.profile?.emotion?.intensity ?? 0.5,
      lastUpdated: Date.now()
    }
  };

  writeDB(db);

  messageCount++;

  let learning = false;
  if (messageCount % 6 === 0) {
    await runLearningEngine();
    learning = true;
  }

  // 🚀 send to frontend (emotion-driven UI)
  res.json({
    reply,
    learning,
    emotion: db.profile.emotion
  });
});

export default router;