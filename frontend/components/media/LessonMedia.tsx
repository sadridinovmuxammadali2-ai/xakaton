"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Download, Plus } from "lucide-react";
import { useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import type { MediaList } from "@/lib/types";
import { MEDIA_META, formatBytes } from "@/lib/media";
import MediaCard from "./MediaCard";
import MediaViewer from "./MediaViewer";
import UploadDialog from "./UploadDialog";

/** Dars sahifasidagi ko'rgazmali materiallar: rasmlar katta, video pleyerda, hujjatlar ro'yxatda. */
export function LessonMedia({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data, reload } = useApi<MediaList>(`/media?courseId=${courseId}&lessonId=${lessonId}&limit=20`);
  const [open, setOpen] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  const items = data?.items ?? [];
  if (!data || (!items.length && !user)) return null;

  return (
    <section className="card mt-6 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-extrabold">Ko'rgazmali materiallar</h2>
        <div className="flex items-center gap-1">
          {user && (
            <button type="button" onClick={() => setUploading(true)} className="btn btn-ghost !px-3 !py-1.5 text-xs">
              <Plus className="size-3.5" /> Qo'shish
            </button>
          )}
          <Link href="/media" className="btn !px-3 !py-1.5 text-xs text-muted hover:text-fg">
            Mediateka <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Bu darsga hali material qo'shilmagan. Video yoki sxema yuklab, boshqalarga yordam bering.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {items.map((m, i) => {
            if (m.type === "image")
              return (
                <figure key={m.id}>
                  <button type="button" onClick={() => setOpen(i)} className="block w-full overflow-hidden rounded-xl border border-line" aria-label={`${m.title} — kattalashtirish`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt={m.title} loading="lazy" className="w-full bg-white transition duration-300 hover:scale-[1.01]" />
                  </button>
                  <figcaption className="mt-2 text-sm">
                    <span className="font-semibold">{m.title}.</span> <span className="text-muted">{m.description}</span>
                  </figcaption>
                </figure>
              );
            if (m.type === "video")
              return (
                <figure key={m.id}>
                  <video src={m.url} controls preload="metadata" playsInline className="w-full rounded-xl bg-black" />
                  <figcaption className="mt-2 text-sm font-semibold">{m.title}</figcaption>
                </figure>
              );
            const M = MEDIA_META[m.type];
            return (
              <div key={m.id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted">
                  <M.icon className="size-5" />
                </span>
                <button type="button" onClick={() => setOpen(i)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-sm font-semibold hover:underline">{m.title}</span>
                  <span className="text-xs text-muted">
                    {M.label} · {formatBytes(m.size)}
                  </span>
                </button>
                {m.type === "audio" && <audio src={m.url} controls preload="none" className="hidden h-9 w-56 sm:block" />}
                <a href={`${m.url}?download=1`} className="btn btn-ghost size-9 !p-0" aria-label="Yuklab olish">
                  <Download className="size-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}

      {open !== null && <MediaViewer items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} onDeleted={() => (setOpen(null), reload())} />}
      {uploading && (
        <UploadDialog
          defaultCourseId={courseId}
          defaultLessonId={lessonId}
          onClose={() => setUploading(false)}
          onUploaded={(m) => {
            setUploading(false);
            reload();
            toast({ icon: <Plus className="size-4" />, title: "Material darsga qo'shildi", desc: m.title });
          }}
        />
      )}
    </section>
  );
}

/** Kurs sahifasidagi barcha materiallar. */
export function CourseMedia({ courseId }: { courseId: string }) {
  const { data, reload } = useApi<MediaList>(`/media?courseId=${courseId}&limit=24`);
  const [open, setOpen] = useState<number | null>(null);
  if (!data?.items.length) return null;

  return (
    <section className="card p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold">Kurs materiallari</h2>
        <span className="text-sm font-semibold text-muted">{data.items.length} ta</span>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {data.items.map((m, i) => (
          <MediaCard key={m.id} item={m} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {open !== null && <MediaViewer items={data.items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} onDeleted={() => (setOpen(null), reload())} />}
    </section>
  );
}
