import fs from "fs";

const DB_PATH = "./storage/db.json";

function safeRead() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw);

    return {
      conversations: [],
      profile: {},
      summary: "",
      facts: [],
      ...parsed
    };
  } catch (err) {
    return {
      conversations: [],
      profile: {},
      summary: "",
      facts: []
    };
  }
}

export function readDB() {
  return safeRead();
}

export function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export async function updateMemory(userMsg, aiMsg) {
  const db = safeRead();

  db.conversations.push({
    user: userMsg,
    ai: aiMsg,
    timestamp: Date.now()
  });

  writeDB(db);
}