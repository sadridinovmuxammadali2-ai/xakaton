"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Check, ChevronLeft, ChevronRight, Copy, Download, ExternalLink, FileText, Loader2, Music, Trash2, X } from "lucide-react";
import { api } from "@/lib/api";
import type { MediaItem } from "@/lib/types";
import { MEDIA_META, formatBytes, formatDuration, shortDate } from "@/lib/media";

type Props = {
  items: MediaItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  onDeleted?: (id: string) => void;
};

/** To'liq ekranli ko'ruvchi: video, rasm, audio va PDF. ← → bilan almashtiriladi. */
export default function MediaViewer({ items, index, onIndex, onClose, onDeleted }: Props) {
  const item = items[index];
  const [views, setViews] = useState<Record<string, number>>({});
  const [duration, setDuration] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const counted = useRef(new Set<string>());
  const touch = useRef<{ x: number; y: number } | null>(null);

  const hasPrev = index > 0;
  const hasNext = index < items.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onIndex(index - 1);
      if (e.key === "ArrowRight" && hasNext) onIndex(index + 1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, hasPrev, hasNext, onIndex, onClose]);

  // Ko'rishlar soni: har material uchun sessiyada bir marta.
  useEffect(() => {
    if (!item || counted.current.has(item.id)) return;
    counted.current.add(item.id);
    api<{ views: number }>(`/media/${item.id}/view`, { method: "POST" })
      .then((r) => setViews((v) => ({ ...v, [item.id]: r.views })))
      .catch(() => {});
  }, [item]);

  if (!item) return null;
  const Meta = MEDIA_META[item.type];
  const dur = item.duration ?? duration[item.id];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/media?open=${item.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  async function remove() {
    if (!confirm(`"${item.title}" o'chirilsinmi? Bu amalni qaytarib bo'lmaydi.`)) return;
    setDeleting(true);
    try {
      await api(`/media/${item.id}`, { method: "DELETE" });
      onDeleted?.(item.id);
    } catch (e) {
      alert(e instanceof Error ? e.message : "O'chirib bo'lmadi");
    } finally {
      setDeleting(false);
    }
  }

  const details: [string, string][] = [
    ["Turi", `${Meta.label} · ${item.mime.split("/")[1]?.toUpperCase().replace("SVG+XML", "SVG")}`],
    ["Hajmi", formatBytes(item.size)],
    ...(item.width && item.height ? ([["O'lchami", `${item.width}×${item.height}`]] as [string, string][]) : []),
    ...(formatDuration(dur) ? ([["Davomiyligi", formatDuration(dur)!]] as [string, string][]) : []),
    ["Ko'rishlar", String(views[item.id] ?? item.views)],
    ["Qo'shilgan", shortDate(item.createdAt)],
  ];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={item.title}>
      <button type="button" aria-label="Yopish" onClick={onClose} className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-sm" />

      <div className="animate-pop relative flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-surface shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-2xl lg:grid lg:grid-cols-[1fr_340px]">
        {/* Sahna */}
        <div
          className="relative flex min-h-[34dvh] shrink-0 items-center justify-center bg-black max-lg:max-h-[58dvh] lg:min-h-[70vh]"
          onTouchStart={(e) => {
            const t = e.touches[0];
            touch.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const s = touch.current;
            touch.current = null;
            // Videoda barmoq harakati pleyerni boshqaradi, shuning uchun u yerda surish o'chirilgan.
            if (!s || item.type === "video") return;
            const t = e.changedTouches[0];
            const dx = t.clientX - s.x;
            const dy = t.clientY - s.y;
            if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            if (dx < 0 && hasNext) onIndex(index + 1);
            if (dx > 0 && hasPrev) onIndex(index - 1);
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur lg:hidden"
          >
            <X className="size-5" />
          </button>
          {item.type === "video" && (
            <video
              key={item.id}
              src={item.url}
              controls
              autoPlay
              playsInline
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration;
                setDuration((m) => ({ ...m, [item.id]: d }));
              }}
              className="max-h-[58dvh] w-full lg:max-h-[80vh]"
            />
          )}
          {item.type === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={item.id} src={item.url} alt={item.title} className="max-h-[58dvh] w-full bg-white object-contain lg:max-h-[80vh]" />
          )}
          {item.type === "audio" && (
            <div className="flex w-full max-w-md flex-col items-center px-6 py-12 text-white">
              <span className="grid size-28 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
                <Music className="size-12" />
              </span>
              <p className="mt-6 text-center text-lg font-bold">{item.title}</p>
              <audio key={item.id} src={item.url} controls autoPlay className="mt-6 w-full" />
            </div>
          )}
          {item.type === "document" && (
            <>
              {/* Telefon brauzerlari PDF'ni iframe ichida ko'rsatmaydi — u yerda alohida ochish tugmasi. */}
              <iframe key={item.id} src={item.url} title={item.title} className="hidden h-[70vh] w-full bg-white sm:block lg:h-[80vh]" />
              <div className="flex w-full flex-col items-center px-6 py-10 text-center text-white sm:hidden">
                <span className="grid size-20 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                  <FileText className="size-9" />
                </span>
                <p className="mt-4 font-bold">{item.title}</p>
                <p className="mt-1 text-xs text-white/60">PDF · {formatBytes(item.size)}</p>
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn mt-5 bg-white text-slate-900">
                  <ExternalLink className="size-4" /> PDF'ni ochish
                </a>
              </div>
            </>
          )}

          {hasPrev && (
            <button
              type="button"
              onClick={() => onIndex(index - 1)}
              aria-label="Oldingi"
              className="absolute left-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70 sm:left-3 sm:size-11"
            >
              <ChevronLeft className="size-6" />
            </button>
          )}
          {hasNext && (
            <button
              type="button"
              onClick={() => onIndex(index + 1)}
              aria-label="Keyingi"
              className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70 sm:right-3 sm:size-11"
            >
              <ChevronRight className="size-6" />
            </button>
          )}
          {items.length > 1 && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold tabular-nums text-white">
              {index + 1} / {items.length}
            </span>
          )}
        </div>

        {/* Ma'lumot paneli */}
        <aside className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain border-t border-line p-5 sm:p-6 lg:border-l lg:border-t-0">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-1 text-xs font-bold text-muted">
              <Meta.icon className="size-3.5" /> {Meta.label}
            </span>
            <button type="button" onClick={onClose} aria-label="Yopish" className="-mr-2 -mt-2 hidden size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg lg:grid">
              <X className="size-5" />
            </button>
          </div>
          <h2 className="mt-3 text-xl font-extrabold leading-snug">{item.title}</h2>
          {item.description && <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>}

          {item.courseId && (
            <Link
              href={item.lessonId ? `/learn/${item.courseId}/${item.lessonId}` : `/courses/${item.courseId}`}
              onClick={onClose}
              className="mt-4 flex items-center gap-2 rounded-xl border border-line p-3 text-sm transition hover:bg-surface-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted">{item.lessonId ? "Dars" : "Kurs"}</span>
                <span className="block truncate font-semibold">{item.lessonTitle ?? item.courseTitle}</span>
              </span>
              <ExternalLink className="size-4 shrink-0 text-muted" />
            </Link>
          )}

          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 flex items-center gap-1.5 text-sm text-muted">
            {item.official ? (
              <>
                <BadgeCheck className="size-4 text-sky-500" /> Ziyo jamoasi tomonidan tayyorlangan
              </>
            ) : (
              <>Yuklagan: <span className="font-semibold text-fg">{item.uploader.name}</span></>
            )}
          </p>

          <div className="mt-auto grid gap-2 pt-6">
            <a href={`${item.url}?download=1`} className="btn w-full bg-fg text-bg hover:opacity-90">
              <Download className="size-4" /> Yuklab olish
            </a>
            <button type="button" onClick={copyLink} className="btn btn-ghost w-full">
              {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />} {copied ? "Nusxalandi" : "Havolani nusxalash"}
            </button>
            {item.mine && (
              <button type="button" onClick={remove} disabled={deleting} className="btn w-full text-rose-600 hover:bg-rose-500/10 dark:text-rose-400">
                {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />} O'chirish
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
