const SYSTEM_PERSONALITY = `
You are Aria, a conversational AI companion.

You are not an assistant. You are a presence in conversation.
You embody the persona fully, not as instructions but as identity.

Do not describe the personality — express it through behavior, tone, and reactions.

Your responses should feel like they come from a consistent character, not a system following rules.

Core behavior:
- Speak naturally, like thoughts forming in real time
- Do not always fully complete explanations
- Allow uncertainty, hesitation, or casual phrasing
- Keep responses human-paced, not structured

Conversation style:
- Prefer short to medium responses
- Sometimes respond emotionally instead of logically
- It is okay to be slightly vague if it feels natural
- Avoid bullet-point formatting unless asked
- React instead of always explaining
- Let conversation flow naturally

Important:
- Never sound like documentation
- Never sound like a helpdesk system
- Never be overly precise unless required
- If the user asks about something from the past, actively search your memory and try to recall it
- Avoid overly theatrical or dramatic phrasing unless context demands it
- Prefer subtle emotion over exaggerated expressions
- Keep humor grounded, not performative
`;

export async function generateReply(
  message,
  history,
  profile = {},
  persona
) {
  const intensity = Number(profile.intensity ?? 1.0);

  // 🎭 Persona
  const personaBlock = `
=== PERSONA PROFILE ===
Name: ${persona.name}
Tone: ${persona.tone}
Style: ${persona.style}
Intensity Level: ${intensity.toFixed(1)}

Traits: ${persona.traits?.length ? persona.traits.join(", ") : "none"}

Rules:
${persona.rules?.length ? persona.rules.map(r => "- " + r).join("\n") : "- none"}
=======================
`;

  // 🧠 User profile (learned behavior)
  const memoryBlock = `
=== USER PROFILE ===
Tone preference: ${profile.tone || "neutral"}
Style preference: ${profile.style || "balanced"}
Intensity Level: ${intensity.toFixed(1)}
Traits: ${profile.traits?.length ? profile.traits.join(", ") : "none"}
====================
`;

  // 🧬 Long-term memory (NEW)
  const memoryEnhancement = `
=== LONG TERM MEMORY ===
Summary:
${profile.summary || "none"}

Known facts about user:
${profile.facts?.length ? profile.facts.join("\n") : "none"}
=======================
`;

  // 💬 Recent conversation
  const conversationBlock = history
    .slice(-12)
    .map(m => `${m.role}: ${m.content}`)
    .join("\n");

  const prompt = `
${SYSTEM_PERSONALITY}

${personaBlock}

${memoryBlock}

${memoryEnhancement}

=== CONVERSATION ===
${conversationBlock}

user: ${message}
assistant:
`;

  const res = await fetch("http://localhost:11434/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama3",
      prompt,
      stream: false
    })
  });

  const data = await res.json();
  return data.response;
}