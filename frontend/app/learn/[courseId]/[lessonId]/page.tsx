"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  PartyPopper,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { paletteOf } from "@/lib/course-theme";
import type { LessonPayload, SubmitResult } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";
import LessonContent from "@/components/LessonContent";
import Quiz from "@/components/Quiz";
import LessonNotes from "@/components/LessonNotes";
import { LessonMedia } from "@/components/media/LessonMedia";

export default function LearnPage() {
  return (
    <RequireAuth>
      <Learn />
    </RequireAuth>
  );
}

function Learn() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const router = useRouter();
  const { setUser } = useAuth();
  const { toast, celebrate, unlock } = useToast();
  const { data, error, reload } = useApi<LessonPayload>(`/courses/${courseId}/lessons/${lessonId}`);

  const key = `${courseId}/${lessonId}`;
  const [state, setState] = useState<{ key: string; result: SubmitResult | null; attempt: number }>({ key, result: null, attempt: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  // Boshqa darsga o'tilganda holatni tozalash (effektsiz).
  const current = state.key === key ? state : { key, result: null, attempt: 0 };
  const result = current.result;

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-6xl">📭</p>
        <h1 className="mt-4 text-2xl font-extrabold">{error}</h1>
        <Link href={`/courses/${courseId}`} className="btn btn-ghost mt-6">
          <ArrowLeft className="size-4" /> Kursga qaytish
        </Link>
      </div>
    );
  }

  if (!data || data.lesson.id !== lessonId) {
    return (
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[280px_1fr]">
        <div className="skeleton hidden h-96 lg:block" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-1/3" />
          <div className="skeleton h-12 w-2/3" />
          <div className="skeleton h-80 w-full" />
        </div>
      </div>
    );
  }

  const p = paletteOf(data.course.color);
  const doneCount = data.outline.filter((l) => l.done).length;

  async function submit(answers: number[]) {
    setSubmitting(true);
    try {
      const r = await api<SubmitResult>(`/courses/${courseId}/lessons/${lessonId}/submit`, { method: "POST", json: { answers } });
      setState({ key, result: r, attempt: current.attempt });
      setUser(r.user);
      reload();

      if (r.xpEarned > 0) toast({ icon: <Zap className="size-4" />, title: `+${r.xpEarned} XP`, desc: r.firstCompletion ? "Dars muvaffaqiyatli yakunlandi" : "Natijangiz yaxshilandi" });
      if (!r.passed) toast({ icon: <RotateCcw className="size-4" />, title: "Yana bir urinib ko'ring", desc: "Darsni o'tish uchun kamida 50% to'g'ri javob kerak" });
      if (r.levelUp) toast({ icon: <TrendingUp className="size-4" />, title: `${r.user.level}-darajaga ko'tarildingiz`, desc: `Yangi unvon: ${r.user.title}` });
      if (r.courseCompleted) toast({ icon: <Trophy className="size-4" />, title: "Kurs yakunlandi", desc: "+100 XP bonus" });
      if (r.newBadges.length) unlock(r.newBadges);
      else if (r.levelUp || r.courseCompleted || r.correct === r.total) celebrate();
      document.getElementById("quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) {
      toast({ icon: <AlertCircle className="size-4" />, title: "Xatolik", desc: e instanceof Error ? e.message : "" });
    } finally {
      setSubmitting(false);
    }
  }

  const outline = (
    <nav aria-label="Dars rejasi">
      <ol className="space-y-1">
        {data.outline.map((l, i) => {
          const active = l.id === lessonId;
          return (
            <li key={l.id}>
              <Link
                href={`/learn/${courseId}/${l.id}`}
                onClick={() => setOutlineOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  active ? "bg-indigo-500/10 font-extrabold text-indigo-700 dark:text-indigo-200" : "font-semibold text-muted hover:bg-surface-2 hover:text-fg"
                }`}
              >
                {l.done ? (
                  <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                ) : (
                  <span className="relative grid size-5 shrink-0 place-items-center">
                    <Circle className={`size-5 ${active ? "text-indigo-500" : "text-line"}`} />
                    <span className="absolute text-[9px] font-extrabold">{i + 1}</span>
                  </span>
                )}
                <span className="line-clamp-2">{l.title}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block">
        <div className="card sticky top-24 p-4">
          <Link href={`/courses/${courseId}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-surface-2">
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-linear-to-br ${p.grad} text-xl`}>{data.course.emoji}</span>
            <span className="line-clamp-2 text-sm font-extrabold leading-tight">{data.course.title}</span>
          </Link>
          <div className="mx-2 my-4">
            <div className="mb-1.5 flex justify-between text-xs font-bold text-muted">
              <span>Progress</span>
              <span>
                {doneCount}/{data.total}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div className={`h-full rounded-full ${p.bar} transition-all duration-700`} style={{ width: `${(doneCount / data.total) * 100}%` }} />
            </div>
          </div>
          {outline}
        </div>
      </aside>

      <article className="min-w-0">
        <div className="lg:hidden">
          <button type="button" onClick={() => setOutlineOpen((o) => !o)} className="card flex w-full items-center gap-3 p-3 text-left" aria-expanded={outlineOpen}>
            <span className={`grid size-9 shrink-0 place-items-center rounded-lg bg-linear-to-br ${p.grad}`}>{data.course.emoji}</span>
            <span className="flex-1 text-sm font-bold">
              {data.index + 1}/{data.total} · {data.course.title}
            </span>
            <ChevronDown className={`size-5 transition ${outlineOpen ? "rotate-180" : ""}`} />
          </button>
          {outlineOpen && <div className="card animate-pop mt-2 p-3">{outline}</div>}
        </div>

        <header className="mt-6 lg:mt-0">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${p.soft}`}>
              {data.index + 1}-dars / {data.total}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-muted">
              <Clock className="size-3.5" /> {data.lesson.minutes} daqiqa
            </span>
            {data.progress.done && (
              <span className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="size-3.5" /> Yakunlangan
              </span>
            )}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{data.lesson.title}</h1>
        </header>

        <div className="card mt-6 p-6 sm:p-9">
          <LessonContent blocks={data.lesson.content} />
          <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-violet-500/40 bg-violet-500/5 p-4 sm:flex-row sm:items-center">
            <Bot className="size-6 shrink-0 text-violet-500" />
            <p className="flex-1 text-sm">
              <strong className="font-extrabold">Biror joyi tushunarsizmi?</strong> AI repetitor shu dars bo'yicha sodda tilda tushuntirib beradi.
            </p>
            <Link href={`/tutor?q=${encodeURIComponent(data.lesson.title)}`} className="btn btn-ghost !py-2">
              <Sparkles className="size-4 text-violet-500" /> AI dan so'rash
            </Link>
          </div>
        </div>

        <LessonMedia key={`media-${key}`} courseId={courseId} lessonId={lessonId} />

        <LessonNotes key={key} courseId={courseId} lessonId={lessonId} />

        <section id="quiz" className="mt-10 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">Bilimingizni sinang</h2>
              <p className="mt-1 text-sm text-muted">Har to'g'ri javob +10 XP, darsni yakunlash +20 XP.</p>
            </div>
            {data.progress.bestCorrect > 0 && !result && (
              <span className="chip">
                Eng yaxshi natija: {data.progress.bestCorrect}/{data.lesson.quiz.length}
              </span>
            )}
          </div>

          {result && (
            <div
              className={`animate-pop mb-6 overflow-hidden rounded-3xl p-6 text-white shadow-xl sm:p-8 ${
                result.passed ? "bg-linear-to-br from-emerald-500 to-teal-600 shadow-emerald-500/25" : "bg-linear-to-br from-rose-500 to-orange-500 shadow-rose-500/25"
              }`}
            >
              <div className="flex flex-wrap items-center gap-5">
                <span className="grid size-16 place-items-center rounded-2xl bg-white/20 text-3xl">
                  {result.passed ? (result.correct === result.total ? "🏆" : "🎉") : "💪"}
                </span>
                <div className="flex-1">
                  <p className="text-2xl font-extrabold">
                    {result.correct}/{result.total} to'g'ri — {result.passed ? (result.correct === result.total ? "Mukammal!" : "Ajoyib!") : "Yana urinib ko'ring"}
                  </p>
                  <p className="mt-1 text-white/85">
                    {result.xpEarned > 0 ? `+${result.xpEarned} XP qo'lga kiritildi` : "Bu safar yangi XP yo'q — natijani yaxshilasangiz XP olasiz"}
                    {result.courseCompleted && " · Kurs to'liq yakunlandi!"}
                  </p>
                </div>
                {result.passed && result.nextLessonId ? (
                  <button type="button" onClick={() => router.push(`/learn/${courseId}/${result.nextLessonId}`)} className="btn bg-white text-slate-900 hover:bg-white/90">
                    Keyingi dars <ArrowRight className="size-4" />
                  </button>
                ) : result.passed && result.certificateCode ? (
                  <Link href={`/certificate/${result.certificateCode}`} className="btn bg-white text-slate-900 hover:bg-white/90">
                    <Award className="size-4" /> Sertifikatni olish
                  </Link>
                ) : result.passed ? (
                  <Link href="/dashboard" className="btn bg-white text-slate-900 hover:bg-white/90">
                    <PartyPopper className="size-4" /> Kabinetga
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setState({ key, result: null, attempt: current.attempt + 1 })}
                    className="btn bg-white text-slate-900 hover:bg-white/90"
                  >
                    <RotateCcw className="size-4" /> Qayta urinish
                  </button>
                )}
              </div>
            </div>
          )}

          <Quiz
            key={`${key}#${current.attempt}`}
            questions={data.lesson.quiz}
            result={result}
            submitting={submitting}
            onSubmit={submit}
            onRetry={() => setState({ key, result: null, attempt: current.attempt + 1 })}
          />
        </section>

        <nav className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Darslar orasida">
          {data.prev ? (
            <Link href={`/learn/${courseId}/${data.prev.id}`} className="card group flex items-center gap-3 p-4 hover:border-indigo-500/40">
              <ArrowLeft className="size-5 text-muted transition group-hover:-translate-x-1" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted">Oldingi dars</p>
                <p className="truncate font-bold">{data.prev.title}</p>
              </div>
            </Link>
          ) : (
            <span />
          )}
          {data.next && (
            <Link href={`/learn/${courseId}/${data.next.id}`} className="card group flex items-center justify-end gap-3 p-4 text-right hover:border-indigo-500/40">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted">Keyingi dars</p>
                <p className="truncate font-bold">{data.next.title}</p>
              </div>
              <ArrowRight className="size-5 text-muted transition group-hover:translate-x-1" />
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
