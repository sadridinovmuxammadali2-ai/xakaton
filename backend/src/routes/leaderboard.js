import { Router } from "express";
import { db } from "../db.js";
import { optionalAuth } from "../middleware/auth.js";
import { computeStreak, levelInfo, weeklyXp } from "../services/gamification.js";

const router = Router();

router.get("/", optionalAuth, (req, res) => {
  const period = req.query.period === "all" ? "all" : "week";
  const rows = db()
    .users.map((u) => ({
      id: u.id,
      name: u.name,
      avatar: u.avatar,
      xp: period === "week" ? weeklyXp(u) : u.xp,
      level: levelInfo(u.xp).level,
      streak: computeStreak(u.activity),
    }))
    .sort((a, b) => b.xp - a.xp)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  const me = req.user ? rows.find((r) => r.id === req.user.id) ?? null : null;
  res.json({ period, top: rows.slice(0, 20), me, total: rows.length });
});

export default router;
