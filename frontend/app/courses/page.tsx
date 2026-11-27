"use client";

import { useDeferredValue, useState } from "react";
import { Search, SearchX } from "lucide-react";
import { useApi } from "@/lib/api";
import type { CourseSummary } from "@/lib/types";
import CourseCard, { CourseCardSkeleton } from "@/components/CourseCard";

const LEVELS = ["Hammasi", "Boshlang'ich", "O'rta"];

export default function CoursesPage() {
  const [category, setCategory] = useState("Hammasi");
  const [level, setLevel] = useState("Hammasi");
  const [q, setQ] = useState("");
  const query = useDeferredValue(q.trim());

  const params = new URLSearchParams();
  if (category !== "Hammasi") params.set("category", category);
  if (level !== "Hammasi") params.set("level", level);
  if (query) params.set("q", query);
  const qs = params.toString();

  const { data, error } = useApi<{ categories: string[]; courses: CourseSummary[] }>(`/courses${qs ? `?${qs}` : ""}`);
  const all = useApi<{ categories: string[] }>("/courses");
  const categories = ["Hammasi", ...(all.data?.categories ?? [])];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-8 sm:p-12">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-500">Kurslar katalogi</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Bugun nimani o'rganamiz?</h1>
          <p className="mt-4 text-muted">Har bir kurs qisqa darslar va interaktiv testlardan iborat. O'zingizga mosini tanlang.</p>
          <label className="relative mt-7 block max-w-lg">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Kurs qidiring: python, ielts, ai…"
              className="input !rounded-2xl !py-3.5 !pl-12 text-base"
              aria-label="Kurs qidirish"
            />
          </label>
        </div>
      </header>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Yo'nalishlar">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                category === c
                  ? "bg-linear-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25"
                  : "border border-line bg-surface text-muted hover:text-fg"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${level === l ? "bg-surface-2 text-fg" : "text-muted hover:text-fg"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <p className="card p-8 text-center text-muted">{error}</p>
        ) : !data ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <CourseCardSkeleton key={i} />
            ))}
          </div>
        ) : data.courses.length === 0 ? (
          <div className="card flex flex-col items-center p-14 text-center">
            <SearchX className="size-10 text-muted" />
            <p className="mt-4 text-lg font-extrabold">Hech narsa topilmadi</p>
            <p className="mt-1 text-sm text-muted">Boshqa so'z bilan qidirib ko'ring yoki filtrlarni tozalang.</p>
            <button
              type="button"
              className="btn btn-ghost mt-5"
              onClick={() => {
                setQ("");
                setCategory("Hammasi");
                setLevel("Hammasi");
              }}
            >
              Filtrlarni tozalash
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.courses.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
