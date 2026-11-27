"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  BookOpenCheck,
  CalendarCheck,
  Check,
  Crown,
  Flame,
  Pencil,
  RefreshCw,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { paletteOf } from "@/lib/course-theme";
import type { DashboardData, User } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";
import ProgressRing from "@/components/ProgressRing";
import { Heatmap, WeekChart } from "@/components/charts";
import Achievements from "@/components/Achievements";

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "Xayrli tun";
  if (h < 12) return "Xayrli tong";
  if (h < 18) return "Xayrli kun";
  return "Xayrli kech";
}

const GOALS = [10, 20, 30, 45];

function Dashboard() {
  const { setUser } = useAuth();
  const { toast, unlock } = useToast();
  const { data, error, reload } = useApi<DashboardData>("/dashboard");
  const [editGoal, setEditGoal] = useState(false);

  // Kabinet ochilganda berilgan nishonlar (masalan, streak) — bir marta ko'rsatiladi.
  useEffect(() => {
    if (data?.newBadges?.length) unlock(data.newBadges);
  }, [data, unlock]);

  if (error) return <p className="mx-auto max-w-xl px-4 py-24 text-center text-muted">{error}</p>;
  if (!data) return <DashboardSkeleton />;

  const { user, stats, today, week, heatmap, continueLearning, recommended, badges, practice } = data;
  const goalRatio = today.minutes / today.goalMinutes;
  const firstName = user.name.split(" ")[0];

  async function setGoal(goalMinutes: number) {
    try {
      const r = await api<{ user: User }>("/auth/me", { method: "PATCH", json: { goalMinutes } });
      setUser(r.user);
      setEditGoal(false);
      reload();
      toast({ icon: <Target className="size-4" />, title: "Kunlik maqsad yangilandi", desc: `Endi kuniga ${goalMinutes} daqiqa` });
    } catch (e) {
      toast({ icon: <AlertCircle className="size-4" />, title: "Xatolik", desc: e instanceof Error ? e.message : "" });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Salomlashish + kunlik maqsad */}
      <section className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-7 text-white shadow-2xl shadow-indigo-600/25 sm:p-10">
        <div className="absolute -right-10 -top-20 size-80 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-semibold text-white/75">{greeting()},</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{firstName}! 👋</h1>
            <p className="mt-3 max-w-md text-white/80">
              {goalRatio >= 1
                ? "Bugungi maqsad bajarildi — zo'r! Streak'ingiz xavfsiz. 🔥"
                : `Bugungi maqsadgacha ${Math.max(0, today.goalMinutes - today.minutes)} daqiqa qoldi. Bitta dars kifoya!`}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-bold backdrop-blur">
                <Crown className="size-4 text-amber-300" /> {user.level}-daraja · {user.title}
              </span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-bold backdrop-blur">
                <Flame className="size-4 text-orange-300" /> {stats.streak} kunlik streak
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6 rounded-3xl bg-white/10 p-5 backdrop-blur">
            <ProgressRing value={goalRatio} size={120} stroke={11} color="#ffffff">
              <div>
                <p className="text-2xl font-extrabold">{Math.min(100, Math.round(goalRatio * 100))}%</p>
                <p className="text-[11px] font-semibold text-white/75">bugun</p>
              </div>
            </ProgressRing>
            <div>
              <p className="text-sm font-semibold text-white/75">Kunlik maqsad</p>
              <p className="text-2xl font-extrabold">
                {today.minutes} / {today.goalMinutes} daq
              </p>
              {editGoal ? (
                <div className="mt-2 flex gap-1.5">
                  {GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${g === today.goalMinutes ? "bg-white text-indigo-700" : "bg-white/15 hover:bg-white/25"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              ) : (
                <button type="button" onClick={() => setEditGoal(true)} className="mt-2 flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white">
                  <Pencil className="size-3" /> O'zgartirish
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Statistika */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Jami XP</span>
            <Zap className="size-5 text-indigo-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{stats.xp}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-linear-to-r from-indigo-500 to-violet-500" style={{ width: `${user.progress * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-muted">
            {user.level + 1}-darajagacha {user.nextLevelXp - user.currentLevelXp} XP
          </p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Streak</span>
            <Flame className="size-5 text-orange-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{stats.streak} kun</p>
          <div className="mt-3 flex gap-1">
            {week.map((d) => (
              <span key={d.date} title={d.date} className={`h-2 flex-1 rounded-full ${d.xp > 0 || d.minutes > 0 ? "bg-orange-500" : "bg-surface-2"}`} />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted">Oxirgi 7 kun</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Darslar</span>
            <BookOpenCheck className="size-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{stats.lessonsDone}</p>
          <p className="mt-3 text-xs text-muted">
            {stats.correct} to'g'ri javob · {stats.coursesCompleted} kurs yakunlangan
          </p>
        </div>
        <Link href="/leaderboard" className="card group p-5 transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-muted">Reytingda</span>
            <Trophy className="size-5 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">#{stats.rank}</p>
          <p className="mt-3 flex items-center gap-1 text-xs text-muted">
            {stats.totalLearners} talaba ichida <ArrowRight className="size-3 transition group-hover:translate-x-1" />
          </p>
        </Link>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Davom ettirish */}
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Davom ettiring</h2>
              <Link href="/courses" className="text-sm font-bold text-indigo-600 hover:underline dark:text-indigo-300">
                Barcha kurslar
              </Link>
            </div>
            {continueLearning.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-line p-8 text-center">
                <p className="text-4xl">🚀</p>
                <p className="mt-3 font-bold">Hali kurs boshlanmagan</p>
                <Link href="/courses" className="btn btn-primary mt-4">
                  Kurs tanlash
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {continueLearning.map((c) => {
                  const p = paletteOf(c.color);
                  return (
                    <Link
                      key={c.courseId}
                      href={`/learn/${c.courseId}/${c.lessonId}`}
                      className="group flex items-center gap-4 rounded-2xl border border-line p-4 transition hover:border-indigo-500/40 hover:bg-indigo-500/5"
                    >
                      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${p.grad} text-2xl shadow-lg`}>{c.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-extrabold">{c.title}</p>
                        <p className="truncate text-sm text-muted">
                          Keyingi: {c.lessonTitle} · {c.minutes} daq
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                            <div className={`h-full rounded-full ${p.bar}`} style={{ width: `${c.percent}%` }} />
                          </div>
                          <span className="text-xs font-bold text-muted">
                            {c.done}/{c.total}
                          </span>
                        </div>
                      </div>
                      <span className="hidden size-10 place-items-center rounded-xl bg-surface-2 transition group-hover:bg-indigo-500 group-hover:text-white sm:grid">
                        <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Faollik */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="card p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-extrabold">Haftalik XP</h2>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-300">{stats.weeklyXp} XP</span>
              </div>
              <div className="mt-4">
                <WeekChart days={week} />
              </div>
            </div>
            <div className="card p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-extrabold">Faollik xaritasi</h2>
                <span className="text-xs font-semibold text-muted">17 hafta</span>
              </div>
              <div className="mt-5">
                <Heatmap days={heatmap} />
              </div>
            </div>
          </section>

          <Achievements badges={badges} />
        </div>

        <aside className="space-y-6">
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Bugungi mashq</h2>
              {practice.dailyStreak > 0 && (
                <span className="chip text-orange-600 dark:text-orange-400" title="Kunlik topshiriq seriyasi">
                  <Flame className="size-3.5" /> {practice.dailyStreak}
                </span>
              )}
            </div>
            <div className="mt-4 divide-y divide-line rounded-xl border border-line">
              <div className="flex items-center gap-3 p-3.5">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-lg ${practice.dailyDone ? "bg-emerald-500 text-white" : "bg-surface-2 text-muted"}`}
                >
                  {practice.dailyDone ? <Check className="size-4" strokeWidth={3} /> : <CalendarCheck className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">Kunlik topshiriq</p>
                  <p className="text-xs text-muted">
                    {practice.dailyResult
                      ? `${practice.dailyResult.correct}/${practice.dailyResult.total} to'g'ri · +${practice.dailyResult.xp} XP`
                      : "3 ta savol · 50 XP gacha"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3.5">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${practice.reviewDue ? "bg-fg text-bg" : "bg-surface-2 text-muted"}`}>
                  <RefreshCw className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">Xatolar ustida ishlash</p>
                  <p className="text-xs text-muted">
                    {practice.reviewDue ? `${practice.reviewDue} ta savol takrorlashni kutmoqda` : "Bugun takrorlash yo'q"}
                  </p>
                </div>
              </div>
            </div>
            <Link href="/practice" className="btn mt-4 w-full bg-fg text-bg hover:opacity-90">
              {practice.dailyDone && !practice.reviewDue ? "Mashq sahifasi" : "Mashqni boshlash"} <ArrowRight className="size-4" />
            </Link>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Tezkor harakatlar</h2>
            <div className="mt-4 grid grid-cols-1 gap-3">
              <Link href="/tutor" className="group flex items-center gap-3 rounded-2xl bg-linear-to-br from-violet-500/10 to-fuchsia-500/10 p-4 transition hover:from-violet-500/20 hover:to-fuchsia-500/20">
                <span className="grid size-11 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg">
                  <Bot className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-extrabold">AI repetitor</p>
                  <p className="text-xs text-muted">Savol bering yoki reja tuzing</p>
                </div>
                <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1" />
              </Link>
              <Link href="/focus" className="group flex items-center gap-3 rounded-2xl bg-linear-to-br from-emerald-500/10 to-teal-500/10 p-4 transition hover:from-emerald-500/20 hover:to-teal-500/20">
                <span className="grid size-11 place-items-center rounded-xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
                  <Timer className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-extrabold">Fokus rejimi</p>
                  <p className="text-xs text-muted">{stats.focusMinutes} daqiqa jami</p>
                </div>
                <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1" />
              </Link>
              <Link href="/leaderboard" className="group flex items-center gap-3 rounded-2xl bg-linear-to-br from-amber-500/10 to-orange-500/10 p-4 transition hover:from-amber-500/20 hover:to-orange-500/20">
                <span className="grid size-11 place-items-center rounded-xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-lg">
                  <Trophy className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-extrabold">Reyting</p>
                  <p className="text-xs text-muted">Siz #{stats.rank} o'rindasiz</p>
                </div>
                <ArrowRight className="size-4 text-muted transition group-hover:translate-x-1" />
              </Link>
            </div>
          </section>

          {recommended.length > 0 && (
            <section className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Target className="size-5 text-indigo-500" /> Siz uchun tavsiya
              </h2>
              <div className="mt-4 space-y-3">
                {recommended.map((c) => {
                  const p = paletteOf(c.color);
                  return (
                    <Link key={c.id} href={`/courses/${c.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-surface-2">
                      <span className={`grid size-12 shrink-0 place-items-center rounded-xl bg-linear-to-br ${p.grad} text-xl`}>{c.emoji}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">{c.title}</p>
                        <p className="text-xs text-muted">
                          {c.category} · {c.lessonCount} dars
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="skeleton h-56 !rounded-[2rem]" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton h-32" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="skeleton h-96 lg:col-span-2" />
        <div className="skeleton h-96" />
      </div>
    </div>
  );
}
