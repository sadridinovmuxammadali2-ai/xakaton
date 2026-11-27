import net from "node:net";
import express from "express";
import cors from "cors";
import { dbInfo, initDb } from "./db.js";
import { initMedia } from "./services/media.js";
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import dashboardRoutes from "./routes/dashboard.js";
import leaderboardRoutes from "./routes/leaderboard.js";
import focusRoutes from "./routes/focus.js";
import aiRoutes from "./routes/ai.js";
import practiceRoutes from "./routes/practice.js";
import certificateRoutes from "./routes/certificates.js";
import searchRoutes from "./routes/search.js";
import notesRoutes from "./routes/notes.js";
import mediaRoutes from "./routes/media.js";

const PORT = Number(process.env.PORT) || 4000;

/** Port band bo'lsa, MongoDB'ni ishga tushirmasdan darhol to'xtaymiz. */
function ensurePortFree(port) {
  return new Promise((resolve) => {
    const probe = net.createServer();
    probe.once("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`\n✖ ${port}-port band — backend allaqachon boshqa oynada ishlayapti.`);
        console.error("  Yechim: o'sha oynani yoping (yoki unda Ctrl + C bosing) va qayta urinib ko'ring.");
        console.error(`  Tekshirish: brauzerda http://localhost:${port}/api/health ni oching.\n`);
        process.exit(1);
      }
      resolve();
    });
    probe.once("listening", () => probe.close(resolve));
    probe.listen(port);
  });
}

await ensurePortFree(PORT);
await initDb();
await initMedia();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

const origins = process.env.CORS_ORIGIN?.split(",").map((s) => s.trim());
app.use(cors({ origin: origins?.length ? origins : true }));
app.use(express.json({ limit: "100kb" }));

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "ziyo-backend", database: dbInfo(), time: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/focus", focusRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/media", mediaRoutes);

app.use("/api", (_req, res) => res.status(404).json({ error: "Manzil topilmadi" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "JSON noto'g'ri formatda" });
  console.error(err);
  res.status(500).json({ error: "Serverda kutilmagan xatolik" });
});

const server = app.listen(PORT, () => {
  const info = dbInfo();
  console.log(`✔ Ziyo API ishga tushdi: http://localhost:${PORT}/api/health`);
  console.log(`  Ma'lumotlar bazasi: ${info.engine === "mongodb" ? `MongoDB — ${info.kind}` : "JSON fayl (zaxira rejim)"}`);
  console.log(`  AI rejimi: ${process.env.ANTHROPIC_API_KEY ? "Claude (RAG)" : "mahalliy (RAG, kalitsiz)"}`);
});

server.on("error", (err) => {
  console.error(err);
  process.exit(1);
});
