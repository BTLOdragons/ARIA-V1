import { useEffect, useState } from "react";
import { getMemory, clearMemory } from "../services/api";

export default function MemoryPanel() {
  const [memory, setMemory] = useState({});

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await getMemory();
    setMemory(data);
  };

  return (
    <div className="memory">
      <h3>Memory</h3>
      <pre>{JSON.stringify(memory, null, 2)}</pre>
      <button onClick={clearMemory}>Forget everything</button>
    </div>
  );
}