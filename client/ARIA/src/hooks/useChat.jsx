import { useState } from "react";
import { sendMessage } from "../services/api";

export default function useChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState("neutral"); // ✅ ADD THIS

  const typeText = (text, callback) => {
    let i = 0;

    const interval = setInterval(() => {
      i++;
      callback(text.slice(0, i));
      if (i >= text.length) clearInterval(interval);
    }, 12);
  };

  const send = async (text) => {
    if (!text.trim()) return;

    const updated = [
      ...messages,
      { role: "user", content: text }
    ];

    setMessages(updated);
    setLoading(true);

    try {
      const res = await sendMessage(text, updated);

      setLoading(false);

      // 🔥 SAVE MOOD FROM BACKEND
      setMood(res.mood || "neutral");

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "" }
      ]);

      typeText(res.reply, (partial) => {
        setMessages(prev => {
          const copy = [...prev];
          copy[copy.length - 1] = {
            role: "assistant",
            content: partial
          };
          return copy;
        });
      });

    } catch (err) {
      setLoading(false);
    }
  };

  return { messages, send, loading, mood };
  console.log(res.mood);
}