"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Loader2, UploadCloud, X } from "lucide-react";
import { uploadWithProgress, useApi } from "@/lib/api";
import type { CourseDetail, CourseSummary, MediaItem, MediaType } from "@/lib/types";
import { ACCEPT, MAX_UPLOAD, MEDIA_META, formatBytes, formatDuration, mediaTypeOf } from "@/lib/media";

type Props = {
  onClose: () => void;
  onUploaded: (item: MediaItem) => void;
  defaultCourseId?: string;
  defaultLessonId?: string;
};

const ACCEPT_ATTR = Object.values(ACCEPT).flat().join(",");

export default function UploadDialog({ onClose, onUploaded, defaultCourseId = "", defaultLessonId = "" }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<MediaType | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ width?: number; height?: number; duration?: number }>({});
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [lessonId, setLessonId] = useState(defaultLessonId);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const courses = useApi<{ courses: CourseSummary[] }>("/courses");
  const course = useApi<{ course: CourseDetail }>(courseId ? `/courses/${courseId}` : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && progress === null && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, progress]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function pick(f: File | undefined) {
    if (!f) return;
    setError("");
    const t = mediaTypeOf(f.type);
    if (!t) return setError("Bu turdagi fayl qo'llanmaydi. Rasm (PNG, JPG, WEBP, GIF), video (MP4, WEBM), audio (MP3, WAV, OGG) yoki PDF tanlang.");
    if (f.size > MAX_UPLOAD) return setError(`Fayl juda katta (${formatBytes(f.size)}). Ruxsat etilgan hajm — 100 MB.`);
    setFile(f);
    setType(t);
    setMeta({});
    setPreview(t === "document" ? null : URL.createObjectURL(f));
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 120));
  }

  function reset() {
    setFile(null);
    setType(null);
    setPreview(null);
    setMeta({});
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !type) return;
    setError("");
    const form = new FormData();
    form.append("title", title.trim());
    form.append("description", description.trim());
    if (courseId) form.append("courseId", courseId);
    if (courseId && lessonId) form.append("lessonId", lessonId);
    if (meta.width) form.append("width", String(meta.width));
    if (meta.height) form.append("height", String(meta.height));
    if (meta.duration) form.append("duration", String(meta.duration));
    form.append("file", file);
    setProgress(0);
    try {
      const r = await uploadWithProgress<{ media: MediaItem }>("/media", form, setProgress);
      onUploaded(r.media);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yuklab bo'lmadi");
      setProgress(null);
    }
  }

  const busy = progress !== null;
  const Meta = type ? MEDIA_META[type] : null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Material yuklash">
      <button type="button" aria-label="Yopish" onClick={() => !busy && onClose()} className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-[2px]" />
      <form
        onSubmit={submit}
        className="animate-pop relative max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-2xl border border-line bg-surface shadow-2xl sm:rounded-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-6 py-4">
          <h2 className="text-lg font-extrabold">Material yuklash</h2>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Yopish" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-40">
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {!file ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                pick(e.dataTransfer.files[0]);
              }}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
                drag ? "border-fg bg-surface-2" : "border-line hover:border-fg/40 hover:bg-surface-2/50"
              }`}
            >
              <span className="grid size-14 place-items-center rounded-full bg-surface-2">
                <UploadCloud className="size-7 text-muted" />
              </span>
              <p className="mt-4 font-bold">Faylni shu yerga tashlang yoki tanlang</p>
              <p className="mt-1 text-xs text-muted">Video, rasm, audio yoki PDF · 100 MB gacha</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="flex max-h-64 items-center justify-center bg-black">
                {type === "image" && preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt=""
                    onLoad={(e) => setMeta({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
                    className="max-h-64 w-full bg-white object-contain"
                  />
                )}
                {type === "video" && preview && (
                  <video
                    src={preview}
                    controls
                    muted
                    onLoadedMetadata={(e) => setMeta({ width: e.currentTarget.videoWidth, height: e.currentTarget.videoHeight, duration: e.currentTarget.duration })}
                    className="max-h-64 w-full"
                  />
                )}
                {type === "audio" && preview && (
                  <audio src={preview} controls onLoadedMetadata={(e) => setMeta({ duration: e.currentTarget.duration })} className="m-6 w-full" />
                )}
                {type === "document" && (
                  <div className="flex w-full items-center gap-3 bg-surface-2 p-6">
                    <FileText className="size-10 text-rose-500" />
                    <span className="truncate font-semibold">{file.name}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
                <span className="flex min-w-0 items-center gap-1.5 text-muted">
                  {Meta && <Meta.icon className="size-3.5 shrink-0" />}
                  <span className="truncate">
                    {file.name} · {formatBytes(file.size)}
                    {formatDuration(meta.duration) ? ` · ${formatDuration(meta.duration)}` : ""}
                  </span>
                </span>
                {!busy && (
                  <button type="button" onClick={reset} className="shrink-0 font-bold text-muted hover:text-fg">
                    Almashtirish
                  </button>
                )}
              </div>
            </div>
          )}
          <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />

          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">Sarlavha</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required minLength={2} placeholder="Masalan: Funksiyalar — video dars" disabled={busy} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold">
              Tavsif <span className="font-medium text-muted">(ixtiyoriy)</span>
            </span>
            <textarea className="input resize-none" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} placeholder="Material nima haqida?" disabled={busy} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Kurs</span>
              <select
                className="input"
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setLessonId("");
                }}
                disabled={busy}
              >
                <option value="">Umumiy material</option>
                {courses.data?.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Dars</span>
              <select className="input" value={lessonId} onChange={(e) => setLessonId(e.target.value)} disabled={busy || !courseId}>
                <option value="">Butun kurs uchun</option>
                {course.data?.course.lessons.map((l, i) => (
                  <option key={l.id} value={l.id}>
                    {i + 1}. {l.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm font-semibold text-rose-600 dark:text-rose-300">{error}</p>}

          {busy && (
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span className="text-muted">{progress! < 1 ? "Yuklanmoqda…" : "MongoDB'ga saqlanmoqda…"}</span>
                <span className="tabular-nums">{Math.round(progress! * 100)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-fg transition-all duration-200" style={{ width: `${progress! * 100}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex justify-end gap-2 border-t border-line bg-surface px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={onClose} disabled={busy} className="btn btn-ghost flex-1 sm:flex-none">
            Bekor qilish
          </button>
          <button type="submit" disabled={!file || busy || title.trim().length < 2} className="btn flex-1 bg-fg text-bg hover:opacity-90 sm:flex-none">
            {busy && <Loader2 className="size-4 animate-spin" />} Yuklash
          </button>
        </div>
      </form>
    </div>
  );
}
