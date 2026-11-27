"use client";

import { useState } from "react";
import { Music, Play } from "lucide-react";
import type { MediaItem } from "@/lib/types";
import { MEDIA_META, formatDuration } from "@/lib/media";

/** Kartochka uchun ko'rinish: rasm, video kadri, audio to'lqini yoki hujjat varag'i. */
export default function MediaThumb({ item, showBadge = true }: { item: MediaItem; showBadge?: boolean }) {
  const [duration, setDuration] = useState<number | null>(item.duration);
  const Meta = MEDIA_META[item.type];

  return (
    <div className="relative aspect-video overflow-hidden bg-surface-2">
      {item.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.url}
          alt={item.title}
          loading="lazy"
          className="h-full w-full bg-white object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      )}

      {item.type === "video" && (
        <>
          <video
            src={`${item.url}#t=0.6`}
            preload="metadata"
            muted
            playsInline
            onLoadedMetadata={(e) => !duration && setDuration(e.currentTarget.duration)}
            className="h-full w-full bg-black object-cover"
          />
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-14 place-items-center rounded-full bg-white/95 text-slate-900 shadow-xl transition duration-300 group-hover:scale-110">
              <Play className="ml-0.5 size-6 fill-current" />
            </span>
          </span>
        </>
      )}

      {item.type === "audio" && (
        <div className="flex h-full w-full items-center justify-center gap-4 px-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-fg text-bg">
            <Music className="size-5" />
          </span>
          <div className="flex h-16 flex-1 items-center gap-[3px]">
            {Array.from({ length: 36 }, (_, i) => {
              const seed = (item.id.charCodeAt(i % item.id.length) * (i + 7)) % 100;
              return <span key={i} className="flex-1 rounded-full bg-fg/25" style={{ height: `${18 + (seed % 82)}%` }} />;
            })}
          </div>
        </div>
      )}

      {item.type === "document" && (
        <div className="flex h-full w-full items-end justify-center pt-5">
          <div className="relative h-full w-[46%] rounded-t-lg border border-line bg-white px-[7%] pt-[9%] shadow-lg transition duration-500 group-hover:-translate-y-1.5">
            <div className="h-2 w-3/4 rounded bg-slate-800/80" />
            <div className="mt-2 h-1.5 w-1/2 rounded bg-slate-300" />
            {[100, 92, 96, 70, 88, 94].map((w, i) => (
              <div key={i} className="mt-2.5 h-1 rounded bg-slate-200" style={{ width: `${w}%` }} />
            ))}
            <span className="absolute bottom-3 right-3 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-white">PDF</span>
          </div>
        </div>
      )}

      {showBadge && (
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/65 px-2 py-1 text-[11px] font-bold text-white backdrop-blur">
          <Meta.icon className="size-3" /> {Meta.label}
        </span>
      )}
      {item.type === "video" && formatDuration(duration) && (
        <span className="absolute bottom-3 right-3 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-white">
          {formatDuration(duration)}
        </span>
      )}
    </div>
  );
}
