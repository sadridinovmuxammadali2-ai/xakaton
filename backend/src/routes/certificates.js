import { Router } from "express";
import { db, save } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { certificateView, ensureCertificates } from "../services/practice.js";

const router = Router();

/** Joriy foydalanuvchining sertifikatlari. */
router.get("/mine", requireAuth, (req, res) => {
  if (ensureCertificates(req.user).length) save();
  const list = Object.keys(req.user.certificates || {})
    .map((id) => certificateView(req.user, id))
    .filter(Boolean);
  res.json({ certificates: list });
});

/** Ochiq tekshiruv: istalgan kishi kod orqali sertifikat haqiqiyligini ko'ra oladi. */
router.get("/:code", (req, res) => {
  const code = String(req.params.code).toUpperCase();
  for (const user of db().users) {
    for (const [courseId, cert] of Object.entries(user.certificates || {})) {
      if (cert.code === code) return res.json({ certificate: certificateView(user, courseId) });
    }
  }
  res.status(404).json({ error: "Bunday raqamli sertifikat topilmadi" });
});

export default router;
