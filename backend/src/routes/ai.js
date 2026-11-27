import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { tutorReply } from "../services/tutor.js";

const router = Router();
const limiter = rateLimit({ windowMs: 60_000, max: 30, message: "Juda tez yozyapsiz. Bir oz kuting." });

router.post("/chat", requireAuth, limiter, async (req, res, next) => {
  try {
    const raw = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const history = raw
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 1500) }))
      .filter((m) => m.content)
      .slice(-12);

    if (!history.length || history[history.length - 1].role !== "user") {
      return res.status(400).json({ error: "Savol yozing" });
    }
    res.json(await tutorReply(req.user, history));
  } catch (err) {
    next(err);
  }
});

router.get("/status", (_req, res) => {
  res.json({ provider: process.env.ANTHROPIC_API_KEY ? "claude" : "local" });
});

export default router;
