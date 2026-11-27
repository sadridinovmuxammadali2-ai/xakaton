import { FileText, Film, Image as ImageIcon, Music } from "lucide-react";
import type { MediaType } from "./types";

export const MEDIA_META: Record<MediaType, { label: string; plural: string; icon: typeof Film }> = {
  video: { label: "Video", plural: "Videolar", icon: Film },
  image: { label: "Rasm", plural: "Rasmlar", icon: ImageIcon },
  audio: { label: "Audio", plural: "Audiolar", icon: Music },
  document: { label: "PDF", plural: "Hujjatlar", icon: FileText },
};

export const MEDIA_ORDER: MediaType[] = ["video", "image", "audio", "document"];

/** Yuklashga ruxsat etilgan turlar (backend bilan bir xil). */
export const ACCEPT: Record<MediaType, string[]> = {
  image: ["image/png", "image/jpeg", "image/webp", "image/gif"],
  video: ["video/mp4", "video/webm", "video/ogg", "video/quicktime"],
  audio: ["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm", "audio/mp4", "audio/aac", "audio/x-m4a"],
  document: ["application/pdf"],
};

export const MAX_UPLOAD = 100 * 1024 * 1024;

export function mediaTypeOf(mime: string): MediaType | null {
  for (const [type, list] of Object.entries(ACCEPT)) if (list.includes(mime)) return type as MediaType;
  return null;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10 * 1024 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function formatDuration(sec: number | null | undefined) {
  if (!sec || !Number.isFinite(sec)) return null;
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"];
export function shortDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}
