import express from "express";
import { readDB, writeDB } from "../services/memoryService.js";

const router = express.Router();

router.get("/", (req, res) => {
  const db = readDB();
  res.json(db.profile || {});
});

router.delete("/", (req, res) => {
  writeDB({ conversations: [], profile: {} });
  res.json({ success: true });
});

export default router;