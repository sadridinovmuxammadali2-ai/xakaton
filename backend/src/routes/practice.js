import { Router } from "express";
import { save } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { publicUser, syncBadges } from "../services/gamification.js";
import { answerReview, dailyState, reviewSummary, submitDaily } from "../services/practice.js";

const router = Router();
router.use(requireAuth);

/** Takrorlash navbati va kunlik topshiriq holati. */
router.get("/", (req, res) => {
  res.json({ review: reviewSummary(req.user), daily: dailyState(req.user) });
});

router.post("/review", (req, res) => {
  const { key, answer } = req.body ?? {};
  if (typeof key !== "string" || !Number.isInteger(answer)) return res.status(400).json({ error: "Noto'g'ri so'rov" });
  const result = answerReview(req.user, key, answer);
  if (!result) return res.status(404).json({ error: "Bu savol takrorlash navbatida yo'q" });
  const newBadges = syncBadges(req.user);
  save();
  res.json({ ...result, newBadges, user: publicUser(req.user) });
});

router.post("/daily", (req, res) => {
  const answers = req.body?.answers;
  if (!Array.isArray(answers) || answers.length !== 3 || !answers.every(Number.isInteger)) {
    return res.status(400).json({ error: "Uchala savolga ham javob bering" });
  }
  const result = submitDaily(req.user, answers);
  if (result.error) return res.status(409).json({ error: result.error });
  const newBadges = syncBadges(req.user);
  save();
  res.json({ ...result, newBadges, user: publicUser(req.user) });
});

export default router;
