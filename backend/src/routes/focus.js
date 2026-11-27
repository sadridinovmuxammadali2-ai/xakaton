import { Router } from "express";
import { save } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { XP, addActivity, publicUser, syncBadges } from "../services/gamification.js";

const router = Router();

/** Fokus (Pomodoro) sessiyasi tugaganda chaqiriladi. */
router.post("/log", requireAuth, (req, res) => {
  const minutes = Number(req.body?.minutes);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    return res.status(400).json({ error: "Daqiqa 1–180 oralig'ida bo'lishi kerak" });
  }
  const user = req.user;
  const xp = Math.min(minutes, XP.focusMaxPerSession) * XP.focusPerMinute;

  addActivity(user, { xp, minutes });
  user.focusMinutes = (user.focusMinutes || 0) + minutes;
  const newBadges = syncBadges(user);
  save();

  res.json({ xpEarned: xp, newBadges, user: publicUser(user) });
});

export default router;
