"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, Circle, Clock, HelpCircle, Loader2, Star, Target, Users } from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { paletteOf } from "@/lib/course-theme";
import type { CourseDetail } from "@/lib/types";
import ProgressRing from "@/components/ProgressRing";
import { CourseMedia } from "@/components/media/LessonMedia";

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  // Kirgan foydalanuvchi uchun progress bilan qayta yuklash (token bo'yicha).
  const { data, error } = useApi<{ course: CourseDetail }>(authLoading ? null : `/courses/${id}?u=${user?.id ?? "guest"}`);
  const [busy, setBusy] = useState(false);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <p className="text-6xl">🧭</p>
        <h1 className="mt-4 text-2xl font-extrabold">{error}</h1>
        <Link href="/courses" className="btn btn-ghost mt-6">
          <ArrowLeft className="size-4" /> Kurslarga qaytish
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
        <div className="skeleton h-72 w-full !rounded-[2rem]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="skeleton h-96 lg:col-span-2" />
          <div className="skeleton h-72" />
        </div>
      </div>
    );
  }

  const c = data.course;
  const p = paletteOf(c.color);
  const done = c.lessons.filter((l) => l.done).length;
  const started = done > 0;

  async function start() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/courses/${c.id}`)}`);
      return;
    }
    setBusy(true);
    try {
      await api(`/courses/${c.id}/enroll`, { method: "POST" });
    } catch {}
    router.push(`/learn/${c.id}/${c.nextLessonId}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link href="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
        <ArrowLeft className="size-4" /> Barcha kurslar
      </Link>

      <header className={`relative mt-4 overflow-hidden rounded-[2rem] bg-linear-to-br ${p.grad} p-8 text-white shadow-2xl sm:p-12`}>
        <div className="absolute -right-16 -top-16 size-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 right-40 size-64 rounded-full bg-white/10" />
        <span className="absolute bottom-6 right-8 hidden text-[9rem] leading-none drop-shadow-2xl md:block">{c.emoji}</span>
        <div className="relative max-w-2xl">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-bold backdrop-blur">{c.category}</span>
            <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-bold backdrop-blur">{c.level}</span>
          </div>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{c.title}</h1>
          <p className="mt-4 text-lg text-white/85">{c.subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/90">
            <span className="flex items-center gap-1.5"><Star className="size-4 fill-current" /> {c.rating} reyting</span>
            <span className="flex items-center gap-1.5"><Users className="size-4" /> {c.students.toLocaleString("en-US").replace(/,/g, " ")} talaba</span>
            <span className="flex items-center gap-1.5"><BookOpen className="size-4" /> {c.lessonCount} dars</span>
            <span className="flex items-center gap-1.5"><Clock className="size-4" /> {c.minutes} daqiqa</span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={start} disabled={busy} className="btn bg-white !px-7 !py-3.5 text-base text-slate-900 shadow-xl hover:bg-white/90">
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {c.certificateCode ? "Qayta ko'rib chiqish" : started ? "Davom ettirish" : "Kursni boshlash"} <ArrowRight className="size-4" />
            </button>
            {c.certificateCode && (
              <Link href={`/certificate/${c.certificateCode}`} className="btn !px-6 !py-3.5 text-base text-white ring-1 ring-white/50 hover:bg-white/10">
                <Award className="size-4" /> Sertifikat
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6 sm:p-8">
            <h2 className="text-xl font-extrabold">Kurs haqida</h2>
            <p className="mt-3 leading-8 text-muted">{c.description}</p>
            <h3 className="mt-7 flex items-center gap-2 font-extrabold">
              <Target className="size-5 text-indigo-500" /> Nimalarni o'rganasiz
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {c.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5 rounded-xl bg-surface-2/70 p-3.5 text-sm font-medium">
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-500" /> {o}
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Dastur</h2>
              <span className="text-sm font-semibold text-muted">
                {c.lessonCount} dars · {c.minutes} daq
              </span>
            </div>
            <ol className="mt-5 space-y-2.5">
              {c.lessons.map((l, i) => (
                <li key={l.id}>
                  <Link
                    href={user ? `/learn/${c.id}/${l.id}` : `/login?next=${encodeURIComponent(`/learn/${c.id}/${l.id}`)}`}
                    className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-indigo-500/40 hover:bg-indigo-500/5"
                  >
                    {l.done ? (
                      <CheckCircle2 className="size-6 shrink-0 text-emerald-500" />
                    ) : (
                      <span className="relative grid size-6 shrink-0 place-items-center">
                        <Circle className="size-6 text-line" />
                        <span className="absolute text-[10px] font-extrabold text-muted">{i + 1}</span>
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-300">{l.title}</p>
                      <p className="mt-0.5 flex items-center gap-3 text-xs text-muted">
                        <span className="flex items-center gap-1"><Clock className="size-3" /> {l.minutes} daq</span>
                        <span className="flex items-center gap-1"><HelpCircle className="size-3" /> {l.questions} savol</span>
                        {l.done && <span className="font-semibold text-emerald-600 dark:text-emerald-400">{l.bestCorrect}/{l.questions} to'g'ri</span>}
                      </p>
                    </div>
                    <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1 group-hover:text-indigo-500" />
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <CourseMedia courseId={c.id} />
        </div>

        <aside className="space-y-6">
          <div className="card p-6 text-center lg:sticky lg:top-24">
            <ProgressRing value={done / c.lessonCount} size={132} stroke={12} color={p.hex}>
              <div>
                <p className="text-3xl font-extrabold">{Math.round((done / c.lessonCount) * 100)}%</p>
                <p className="text-xs font-semibold text-muted">yakunlandi</p>
              </div>
            </ProgressRing>
            <p className="mt-4 text-sm text-muted">
              {done} / {c.lessonCount} dars bajarildi
            </p>
            <div className="mt-5 rounded-2xl bg-surface-2/70 p-4 text-left text-sm">
              <p className="font-extrabold">Mukofotlar</p>
              <ul className="mt-2 space-y-1.5 text-muted">
                <li>⚡ +10 XP — har to'g'ri javob</li>
                <li>✅ +20 XP — dars yakuni</li>
                <li>🏆 +100 XP — kurs yakuni</li>
              </ul>
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-line p-4 text-left">
              <span className={`grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br ${p.grad} font-extrabold text-white`}>
                {c.instructor.name.charAt(0)}
              </span>
              <div>
                <p className="text-sm font-extrabold">{c.instructor.name}</p>
                <p className="text-xs text-muted">{c.instructor.role}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
