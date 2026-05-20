export async function sendMessage(message, history) {
  const res = await fetch("http://localhost:3001/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history })
  });

  return res.json();
}

export async function getMemory() {
  const res = await fetch("http://localhost:3001/api/memory");
  return res.json();
}

export async function clearMemory() {
  await fetch("http://localhost:3001/api/memory", {
    method: "DELETE"
  });
}