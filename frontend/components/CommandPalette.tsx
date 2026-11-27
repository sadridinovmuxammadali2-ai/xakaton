"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Bot, CornerDownLeft, FileText, Film, GraduationCap, LayoutDashboard, Loader2, RefreshCw, Search, Timer, Trophy, User } from "lucide-react";
import { api } from "@/lib/api";
import { paletteOf } from "@/lib/course-theme";
import type { MediaType, SearchResult } from "@/lib/types";
import { MEDIA_META } from "@/lib/media";

const PAGES = [
  { title: "Kabinet", href: "/dashboard", icon: LayoutDashboard },
  { title: "Kurslar", href: "/courses", icon: GraduationCap },
  { title: "Mashq: kunlik topshiriq va takrorlash", href: "/practice", icon: RefreshCw },
  { title: "Mediateka: video, rasm, PDF", href: "/media", icon: Film },
  { title: "AI repetitor", href: "/tutor", icon: Bot },
  { title: "Reyting", href: "/leaderboard", icon: Trophy },
  { title: "Fokus rejimi", href: "/focus", icon: Timer },
  { title: "Profil va sertifikatlar", href: "/profile", icon: User },
];

function MediaIcon({ type }: { type: MediaType }) {
  const Icon = MEDIA_META[type].icon;
  return (
    <span className="grid size-8 place-items-center rounded-lg border border-line text-muted">
      <Icon className="size-4" />
    </span>
  );
}

type Item = { key: string; title: string; subtitle?: string; snippet?: string | null; href: string; icon: React.ReactNode };

/** Butun sayt bo'ylab qidiruv: Ctrl+K (yoki Cmd+K) bilan ochiladi. */
export function openSearch() {
  window.dispatchEvent(new Event("ziyo:search"));
}

export default function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  function show() {
    setQ("");
    setResults([]);
    setActive(0);
    setOpen(true);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("ziyo:search", show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("ziyo:search", show);
    };
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 10);
  }, [open]);

  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) return;
    let cancelled = false;
    const t = setTimeout(() => {
      api<{ results: SearchResult[] }>(`/search?q=${encodeURIComponent(query)}`)
        .then((r) => {
          if (cancelled) return;
          setResults(r.results);
          setActive(0);
        })
        .catch(() => {})
        .finally(() => !cancelled && setLoading(false));
    }, 160);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  if (!open) return null;

  const searching = q.trim().length >= 2;
  const items: Item[] = searching
    ? results.map((r) => ({
        key: r.id,
        title: r.title,
        subtitle: r.subtitle,
        snippet: r.snippet,
        href: r.href,
        icon:
          r.type === "course" ? (
            <span className={`grid size-8 place-items-center rounded-lg text-white ${paletteOf(r.color).bar}`}>
              <BookOpen className="size-4" />
            </span>
          ) : r.type === "media" && r.mediaType ? (
            <MediaIcon type={r.mediaType} />
          ) : (
            <span className="grid size-8 place-items-center rounded-lg bg-surface-2 text-muted">
              <FileText className="size-4" />
            </span>
          ),
      }))
    : PAGES.filter((p) => p.title.toLowerCase().includes(q.trim().toLowerCase())).map((p) => ({
        key: p.href,
        title: p.title,
        href: p.href,
        icon: (
          <span className="grid size-8 place-items-center rounded-lg bg-surface-2 text-muted">
            <p.icon className="size-4" />
          </span>
        ),
      }));

  function go(item: Item | undefined) {
    if (!item) return;
    setOpen(false);
    router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(items[active]);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Qidiruv">
      <button type="button" aria-label="Yopish" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-[2px]" />
      <div className="animate-pop relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl" onKeyDown={onKeyDown}>
        <div className="flex items-center gap-3 border-b border-line px-4">
          {loading ? <Loader2 className="size-5 animate-spin text-muted" /> : <Search className="size-5 text-muted" />}
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              const v = e.target.value;
              setQ(v);
              setActive(0);
              if (v.trim().length >= 2) setLoading(true);
              else setResults([]);
            }}
            placeholder="Kurs, dars yoki mavzu qidiring…"
            className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
            aria-label="Qidiruv so'zi"
          />
          <kbd className="hidden rounded-md border border-line px-1.5 py-0.5 text-[11px] font-semibold text-muted sm:block">Esc</kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {!searching && <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-muted">Sahifalar</p>}
          {searching && !loading && items.length === 0 && (
            <p className="px-3 py-10 text-center text-sm text-muted">
              &quot;{q.trim()}&quot; bo'yicha hech narsa topilmadi
            </p>
          )}
          <ul ref={listRef}>
            {items.map((it, i) => (
              <li key={it.key}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(it)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === active ? "bg-surface-2" : ""}`}
                >
                  {it.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{it.title}</span>
                    {it.subtitle && <span className="block truncate text-xs text-muted">{it.subtitle}</span>}
                    {it.snippet && <span className="mt-0.5 block truncate text-xs text-muted/80">{it.snippet}</span>}
                  </span>
                  {i === active && <CornerDownLeft className="size-4 shrink-0 text-muted" />}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-muted">
          <span>
            <kbd className="font-semibold">↑ ↓</kbd> tanlash
          </span>
          <span>
            <kbd className="font-semibold">Enter</kbd> ochish
          </span>
          <span className="ml-auto">
            <kbd className="font-semibold">Ctrl K</kbd> istalgan joyda
          </span>
        </div>
      </div>
    </div>
  );
}
