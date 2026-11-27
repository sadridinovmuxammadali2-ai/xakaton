import { Router } from "express";
import { courses } from "../data/index.js";
import { mediaCol } from "../services/media.js";

const router = Router();

const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[ʻʼ’‘`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const blockText = (b) => (b.type === "list" ? b.items.join(" ") : b.text);

// Qidiruv indeksi bir marta tuziladi.
const INDEX = courses.flatMap((c) => [
  {
    type: "course",
    id: c.id,
    title: c.title,
    subtitle: `${c.category} · ${c.lessons.length} dars`,
    href: `/courses/${c.id}`,
    color: c.color,
    title_n: norm(c.title),
    body_n: norm([c.subtitle, c.category, c.description, ...c.tags].join(" ")),
  },
  ...c.lessons.map((l, i) => ({
    type: "lesson",
    id: `${c.id}:${l.id}`,
    title: l.title,
    subtitle: `${c.title} · ${i + 1}-dars`,
    href: `/learn/${c.id}/${l.id}`,
    color: c.color,
    title_n: norm(l.title),
    body_n: norm(l.content.map(blockText).join(" ")),
    blocks: l.content.filter((b) => b.type !== "code").map(blockText),
  })),
]);

function snippet(blocks, q) {
  for (const text of blocks || []) {
    const i = norm(text).indexOf(q);
    if (i >= 0) {
      const start = Math.max(0, i - 40);
      return (start > 0 ? "…" : "") + text.slice(start, start + 120).trim() + "…";
    }
  }
  return null;
}

const TYPE_LABEL = { image: "Rasm", video: "Video", audio: "Audio", document: "PDF hujjat" };
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function searchMedia(q) {
  const col = mediaCol();
  if (!col) return [];
  const rx = new RegExp(escapeRegex(q), "i");
  const docs = await col.find({ $or: [{ title: rx }, { description: rx }] }).sort({ views: -1 }).limit(3).toArray();
  return docs.map((d) => ({
    type: "media",
    id: `media:${d._id}`,
    title: d.title,
    subtitle: `Mediateka · ${TYPE_LABEL[d.type] ?? d.type}`,
    href: `/media?open=${d._id}`,
    color: d.courseId ? (courses.find((c) => c.id === d.courseId)?.color ?? "indigo") : "indigo",
    snippet: null,
    mediaType: d.type,
  }));
}

router.get("/", async (req, res) => {
  const q = norm(req.query.q ?? "");
  if (q.length < 2) return res.json({ results: [] });
  const words = q.split(" ").filter(Boolean);

  const results = INDEX.map((e) => {
    let score = 0;
    if (e.title_n.includes(q)) score += 10;
    for (const w of words) {
      if (e.title_n.includes(w)) score += 4;
      else if (e.body_n.includes(w)) score += 1;
      else return null;
    }
    if (e.type === "course") score += 1;
    return { e, score };
  })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7)
    .map(({ e }) => ({
      type: e.type,
      id: e.id,
      title: e.title,
      subtitle: e.subtitle,
      href: e.href,
      color: e.color,
      snippet: e.type === "lesson" && !e.title_n.includes(q) ? snippet(e.blocks, words[0]) : null,
    }));

  const media = await searchMedia(q).catch(() => []);
  res.json({ results: [...results, ...media] });
});

export default router;
