import { Router } from "express";
import { courses } from "../data/index.js";
import { db, save } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import {
  badgesOf,
  dateKey,
  doneCount,
  lastDays,
  progressOf,
  publicUser,
  syncBadges,
  userStats,
  weeklyXp,
} from "../services/gamification.js";
import { dailyState, ensureCertificates, reviewSummary } from "../services/practice.js";

const router = Router();

const heatLevel = (xp) => (xp <= 0 ? 0 : xp < 20 ? 1 : xp < 50 ? 2 : xp < 90 ? 3 : 4);

router.get("/", requireAuth, (req, res) => {
  const user = req.user;
  // Kunlar bilan bog'liq nishonlar (streak) shu yerda ham tekshiriladi.
  const newBadges = syncBadges(user);
  const newCerts = ensureCertificates(user);
  if (newBadges.length || newCerts.length) save();
  const review = reviewSummary(user);
  const daily = dailyState(user);
  const stats = userStats(user);
  const today = user.activity[dateKey()] || { xp: 0, minutes: 0, lessons: 0 };

  const continueLearning = courses
    .filter((c) => user.enrolled.includes(c.id) && doneCount(user, c) < c.lessons.length)
    .map((c) => {
      const p = progressOf(user, c.id);
      const next = c.lessons.find((l) => !p[l.id]?.done);
      const done = doneCount(user, c);
      const last = Math.max(0, ...Object.values(p).map((e) => (e.completedAt ? Date.parse(e.completedAt) : 0)));
      return {
        courseId: c.id,
        title: c.title,
        emoji: c.emoji,
        color: c.color,
        lessonId: next.id,
        lessonTitle: next.title,
        minutes: next.minutes,
        done,
        total: c.lessons.length,
        percent: Math.round((done / c.lessons.length) * 100),
        last,
      };
    })
    .sort((a, b) => b.last - a.last)
    .map(({ last, ...rest }) => rest);

  const recommended = courses
    .filter((c) => !user.enrolled.includes(c.id))
    .slice(0, 3)
    .map(({ lessons, outcomes, ...c }) => ({ ...c, lessonCount: lessons.length }));

  const heatmap = lastDays(user, 119).map((d) => ({ date: d.date, xp: d.xp, level: heatLevel(d.xp) }));

  const ranked = db()
    .users.map((u) => ({ id: u.id, xp: u.xp }))
    .sort((a, b) => b.xp - a.xp);
  const rank = ranked.findIndex((r) => r.id === user.id) + 1;

  res.json({
    user: publicUser(user),
    stats: {
      ...stats,
      weeklyXp: weeklyXp(user),
      coursesEnrolled: user.enrolled.length,
      rank,
      totalLearners: ranked.length,
    },
    today: { ...today, goalMinutes: user.goalMinutes },
    week: lastDays(user, 7),
    heatmap,
    continueLearning,
    recommended,
    badges: badgesOf(user),
    newBadges,
    practice: {
      reviewDue: review.due,
      reviewTotal: review.total,
      dailyDone: daily.done,
      dailyResult: daily.result ? { correct: daily.result.correct, total: daily.result.total, xp: daily.result.xp } : null,
      dailyStreak: daily.streak,
    },
    certificates: Object.keys(user.certificates || {}).length,
  });
});

export default router;
