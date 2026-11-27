import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { db, save } from "../db.js";
import { signToken, requireAuth } from "../middleware/auth.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { publicUser } from "../services/gamification.js";

const router = Router();
const limiter = rateLimit({ windowMs: 60_000, max: 20, message: "Juda ko'p urinish. 1 daqiqadan so'ng qayta urinib ko'ring." });

const AVATARS = ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#ef4444", "#0ea5e9"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/register", limiter, (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (name.length < 2 || name.length > 60) return res.status(400).json({ error: "Ism 2–60 belgi bo'lishi kerak" });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Email manzili noto'g'ri" });
  if (password.length < 6 || password.length > 100) return res.status(400).json({ error: "Parol kamida 6 belgidan iborat bo'lishi kerak" });
  if (db().users.some((u) => u.email === email)) return res.status(409).json({ error: "Bu email bilan akkaunt allaqachon mavjud" });

  const user = {
    id: randomUUID(),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 8),
    avatar: AVATARS[db().users.length % AVATARS.length],
    createdAt: new Date().toISOString(),
    xp: 0,
    goalMinutes: 20,
    focusMinutes: 0,
    enrolled: [],
    progress: {},
    activity: {},
  };
  db().users.push(user);
  save();
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post("/login", limiter, (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  const user = db().users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Email yoki parol noto'g'ri. Akkauntingiz bo'lmasa, avval ro'yxatdan o'ting." });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.patch("/me", requireAuth, (req, res) => {
  const { goalMinutes, name } = req.body ?? {};
  if (goalMinutes !== undefined) {
    const g = Number(goalMinutes);
    if (!Number.isInteger(g) || g < 5 || g > 240) return res.status(400).json({ error: "Kunlik maqsad 5–240 daqiqa oralig'ida bo'lsin" });
    req.user.goalMinutes = g;
  }
  if (name !== undefined) {
    const n = String(name).trim();
    if (n.length < 2 || n.length > 60) return res.status(400).json({ error: "Ism 2–60 belgi bo'lishi kerak" });
    req.user.name = n;
  }
  save();
  res.json({ user: publicUser(req.user) });
});

export default router;
