import { readDB, writeDB } from "./memoryService.js";

export async function runLearningEngine() {
  const db = readDB();
  const conversations = db.conversations.slice(-30);

  let profile = db.profile || {
    tone: "neutral",
    style: "balanced",
    traits: []
  };

  const text = conversations.map(c => c.user).join(" ").toLowerCase();

  // pattern learning
  if (text.includes("?")) profile.style = "curious";
  if (text.includes("why")) profile.traits.push("analytical");
  if (text.includes("quick")) profile.tone = "concise";
  if (text.includes("explain")) profile.traits.push("teacher-like");

  // remove duplicates
  profile.traits = [...new Set(profile.traits)];

  // 🔥 NEW: generate summary
  const summary = generateSummary(conversations);

  // 🔥 NEW: extract facts
  const facts = extractFacts(conversations);

  // save everything
  db.profile = profile;
  db.summary = summary;
  db.facts = facts;

  writeDB(db);

  console.log("🧠 Updated profile:", profile);
}

function generateSummary(conversations) {
  const last = conversations.slice(-10);

  return last
    .map(c => `User talked about: ${c.user}`)
    .join("\n")
    .slice(0, 500);
}

async function extractFacts(conversations) {
  const facts = [];

  for (const c of conversations.slice(-20)) {
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3",
        prompt: `
Extract a short factual memory from this message.

If nothing important, say "none".

Message:
"${c.user}"
`,
        stream: false
      })
    });

    const data = await res.json();
    const fact = data.response.trim();

    if (fact.toLowerCase() !== "none") {
      facts.push(fact);
    }
  }

  return [...new Set(facts)].slice(-10);
}

async function shouldRemember(text) {
  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama3",
      prompt: `
Decide if the following message contains important personal info or something worth remembering long-term.

Respond ONLY with "yes" or "no".

Message:
"${text}"
`,
      stream: false
    })
  });

  const data = await res.json();
  return data.response.toLowerCase().includes("yes");
}