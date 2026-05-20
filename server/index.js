import express from "express";
import cors from "cors";
import chatRoutes from "./routes/chat.js";
import memoryRoutes from "./routes/memory.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/chat", chatRoutes);
app.use("/api/memory", memoryRoutes);

app.listen(3001, () => {
  console.log("Server running on http://localhost:3001");
});