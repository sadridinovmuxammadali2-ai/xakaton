"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useDeferredValue, useEffect, useRef, useState } from "react";
import { FolderOpen, LayoutGrid, Search, Upload, X } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import type { CourseSummary, MediaItem, MediaList, MediaType } from "@/lib/types";
import { MEDIA_META, MEDIA_ORDER } from "@/lib/media";
import MediaCard from "@/components/media/MediaCard";
import MediaViewer from "@/components/media/MediaViewer";
import UploadDialog from "@/components/media/UploadDialog";

export default function MediaPage() {
  return (
    <Suspense>
      <Mediateka />
    </Suspense>
  );
}

type Viewer = { items: MediaItem[]; index: number } | null;

function Mediateka() {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const openParam = params.get("open");

  const [type, setType] = useState<MediaType | "all">("all");
  const [courseId, setCourseId] = useState("");
  const [sort, setSort] = useState<"new" | "popular">("new");
  const [mine, setMine] = useState(false);
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim());
  const [viewer, setViewer] = useState<Viewer>(null);
  const [uploading, setUploading] = useState(false);
  const handledOpen = useRef<string | null>(null);

  const sp = new URLSearchParams({ sort });
  if (type !== "all") sp.set("type", type);
  if (courseId) sp.set("courseId", courseId);
  if (mine) sp.set("mine", "1");
  if (query) sp.set("q", query);
  const { data, error, reload } = useApi<MediaList>(`/media?${sp}&u=${user?.id ?? "guest"}`);
  const courses = useApi<{ courses: CourseSummary[] }>("/courses");

  // ?open=<id> — qidiruv yoki havoladan kelganda materialni darhol ochish.
  useEffect(() => {
    if (!openParam || !data || handledOpen.current === openParam) return;
    handledOpen.current = openParam;
    const list = data.items;
    api<{ media: MediaItem }>(`/media/${openParam}`)
      .then((r) => {
        // Ro'yxatda bo'lsa — qo'shnilar orasida ← → bilan yurish mumkin.
        const idx = list.findIndex((m) => m.id === r.media.id);
        setViewer(idx >= 0 ? { items: list, index: idx } : { items: [r.media], index: 0 });
      })
      .catch(() => toast({ icon: <X className="size-4" />, title: "Material topilmadi" }));
  }, [openParam, data, toast]);

  function closeViewer() {
    setViewer(null);
    if (openParam) router.replace("/media", { scroll: false });
  }

  const counts = data?.counts;
  const total = data?.total ?? 0;
  const filtered = Boolean(query || courseId || mine || type !== "all");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Mediateka</h1>
          <p className="mt-2 text-muted">
            Video darslar, ko'rgazmali sxemalar, audio va PDF konspektlar — hammasi bir joyda. Materiallar MongoDB'da saqlanadi va darslarga
            bog'langan.
          </p>
        </div>
        {user ? (
          <button type="button" onClick={() => setUploading(true)} className="btn w-full bg-fg !px-5 !py-3 text-bg hover:opacity-90 sm:w-auto">
            <Upload className="size-4" /> Material yuklash
          </button>
        ) : (
          <Link href="/login?next=/media" className="btn btn-ghost">
            Yuklash uchun kiring
          </Link>
        )}
      </header>

      {/* Tur bo'yicha */}
      <div className="-mx-4 mt-8 flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => setType("all")}
          className={`card flex shrink-0 snap-start items-center gap-3 p-4 text-left transition max-sm:min-w-[132px] ${type === "all" ? "!border-fg ring-1 ring-fg" : "hover:border-fg/30"}`}
        >
          <LayoutGrid className="size-5 text-muted" />
          <span>
            <span className="block text-xl font-extrabold tabular-nums">{counts ? total : "—"}</span>
            <span className="text-xs text-muted">Hammasi</span>
          </span>
        </button>
        {MEDIA_ORDER.map((t) => {
          const M = MEDIA_META[t];
          return (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`card flex shrink-0 snap-start items-center gap-3 p-4 text-left transition max-sm:min-w-[132px] ${type === t ? "!border-fg ring-1 ring-fg" : "hover:border-fg/30"}`}
            >
              <M.icon className="size-5 text-muted" />
              <span>
                <span className="block text-xl font-extrabold tabular-nums">{counts ? counts[t] : "—"}</span>
                <span className="text-xs text-muted">{M.plural}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Asboblar paneli */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center">
        <label className="relative col-span-2 sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Material qidirish…" className="input !pl-10" aria-label="Material qidirish" />
        </label>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="input min-w-0 truncate sm:!w-auto sm:max-w-[280px]" aria-label="Kurs bo'yicha">
          <option value="">Barcha kurslar</option>
          {courses.data?.courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as "new" | "popular")} className="input min-w-0 sm:!w-auto" aria-label="Saralash">
          <option value="new">Avval yangilari</option>
          <option value="popular">Eng ko'p ko'rilgan</option>
        </select>
        {user && (
          <button
            type="button"
            onClick={() => setMine((m) => !m)}
            aria-pressed={mine}
            className={`col-span-2 h-[42px] rounded-xl border px-4 text-sm font-semibold transition sm:col-span-1 ${mine ? "border-fg bg-fg text-bg" : "border-line bg-surface text-muted hover:text-fg"}`}
          >
            Mening yuklaganlarim
          </button>
        )}
      </div>

      {/* Ro'yxat */}
      <div className="mt-6">
        {error ? (
          <p className="card p-8 text-center text-muted">{error}</p>
        ) : !data ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton aspect-video !rounded-none" />
                <div className="space-y-2 p-4">
                  <div className="skeleton h-4 w-4/5" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <FolderOpen className="size-10 text-muted" />
            <p className="mt-4 text-lg font-extrabold">{filtered ? "Hech narsa topilmadi" : "Hali material yo'q"}</p>
            <p className="mt-1 max-w-sm text-sm text-muted">
              {mine ? "Siz hali material yuklamagansiz. Birinchi video yoki konspektingizni qo'shing." : "Filtrlarni o'zgartirib ko'ring yoki yangi material yuklang."}
            </p>
            {filtered && (
              <button
                type="button"
                className="btn btn-ghost mt-5"
                onClick={() => {
                  setQ("");
                  setCourseId("");
                  setMine(false);
                  setType("all");
                }}
              >
                Filtrlarni tozalash
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data.items.map((m, i) => (
              <MediaCard key={m.id} item={m} onOpen={() => setViewer({ items: data.items, index: i })} />
            ))}
          </div>
        )}
      </div>

      {viewer && (
        <MediaViewer
          items={viewer.items}
          index={viewer.index}
          onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))}
          onClose={closeViewer}
          onDeleted={(id) => {
            closeViewer();
            reload();
            toast({ icon: <X className="size-4" />, title: "Material o'chirildi", desc: `ID: ${id.slice(-6)}` });
          }}
        />
      )}

      {uploading && (
        <UploadDialog
          defaultCourseId={courseId}
          onClose={() => setUploading(false)}
          onUploaded={(m) => {
            setUploading(false);
            setType("all");
            setMine(false);
            setSort("new");
            reload();
            toast({ icon: <Upload className="size-4" />, title: "Material yuklandi", desc: m.title });
            setViewer({ items: [m], index: 0 });
          }}
        />
      )}
    </div>
  );
}
