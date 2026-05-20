import { useState } from "react";

export default function InputBox({ onSend }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  return (
    <div className="input-wrapper">
      <div className="input-bar">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message ARIA..."
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />

        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}