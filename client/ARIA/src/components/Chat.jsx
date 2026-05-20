import useChat from "../hooks/useChat";
import InputBox from "./InputBox";

export default function Chat() {
  const { messages, send, loading, mood } = useChat();

  // how many recent messages stay fully visible
  const VISIBLE_LIMIT = 6;

  return (
    <div className={`chat-container ${mood}`}>
      <div className="messages">
        {messages.slice(-8).map((m, i, arr) => {
          // true age-based fading (not index-based guessing)
          const isOld =
            i < arr.length - VISIBLE_LIMIT;

          const fadeLevel = isOld ? 0.35 : 1;

          return (
            <div
              key={m.timestamp || i}
              className={`bubble ${m.role} ${m.mood || ""}`}
              style={{
                opacity: fadeLevel,
                transform: isOld ? "scale(0.96)" : "scale(1)",
                filter: isOld ? "blur(0.2px)" : "none",
                transition: "all 0.25s ease"
              }}
            >
              {m.content}
            </div>
          );
        })}

        {loading && (
          <div className="bubble assistant typing">
            <span className="dot"></span>
            <span className="dot"></span>
            <span className="dot"></span>
          </div>
        )}
      </div>

      <InputBox onSend={send} />
    </div>
  );
}