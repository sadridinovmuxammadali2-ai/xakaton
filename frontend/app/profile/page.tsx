"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Award, BookOpenCheck, Check, CheckCircle2, Loader2, LogOut, NotebookPen, Timer, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { api, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { paletteOf } from "@/lib/course-theme";
import type { Certificate, DashboardData, User } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";
import { formatDate } from "@/components/Achievements";

type Note = { courseId: string; lessonId: string; courseTitle: string; lessonTitle: string; text: string; updatedAt: string };

const GOALS = [10, 15, 20, 30, 45, 60];

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}

function Profile() {
  const { user, setUser, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const dash = useApi<DashboardData>("/dashboard");
  const certs = useApi<{ certificates: Certificate[] }>("/certificates/mine");
  const notes = useApi<{ notes: Note[] }>("/notes");

  const [name, setName] = useState(user!.name);
  const [goal, setGoal] = useState(user!.goalMinutes);
  const [saving, setSaving] = useState(false);
  const dirty = name.trim() !== user!.name || goal !== user!.goalMinutes;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api<{ user: User }>("/auth/me", { method: "PATCH", json: { name: name.trim(), goalMinutes: goal } });
      setUser(r.user);
      toast({ icon: <Check className="size-4" />, title: "Profil saqlandi" });
    } catch (err) {
      toast({ icon: <Check className="size-4" />, title: "Saqlab bo'lmadi", desc: err instanceof Error ? err.message : "" });
    } finally {
      setSaving(false);
    }
  }

  const u = user!;
  const s = dash.data?.stats;
  const stats = [
    { icon: Zap, label: "Jami XP", value: u.xp },
    { icon: BookOpenCheck, label: "Darslar", value: s?.lessonsDone ?? "—" },
    { icon: CheckCircle2, label: "To'g'ri javoblar", value: s?.correct ?? "—" },
    { icon: Timer, label: "Fokus daqiqalari", value: s?.focusMinutes ?? "—" },
    { icon: Award, label: "Sertifikatlar", value: certs.data?.certificates.length ?? "—" },
    { icon: NotebookPen, label: "Eslatmalar", value: notes.data?.notes.length ?? "—" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <section className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <span className="grid size-20 shrink-0 place-items-center rounded-2xl text-3xl font-extrabold text-white" style={{ background: u.avatar }}>
          {u.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold tracking-tight">{u.name}</h1>
          <p className="truncate text-sm text-muted">{u.email}</p>
          <p className="mt-2 text-sm">
            <span className="font-bold">{u.level}-daraja</span> <span className="text-muted">· {u.title} · {formatDate(u.joinedAt)} dan beri a'zo</span>
          </p>
          <div className="mt-3 h-1.5 max-w-sm overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-fg" style={{ width: `${u.progress * 100}%` }} />
          </div>
          <p className="mt-1 text-xs text-muted">
            Keyingi darajagacha {u.nextLevelXp - u.currentLevelXp} XP
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="btn btn-ghost self-start"
        >
          <LogOut className="size-4" /> Chiqish
        </button>
      </section>

      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((st) => (
          <div key={st.label} className="card p-4">
            <st.icon className="size-4 text-muted" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{st.value}</p>
            <p className="text-xs text-muted">{st.label}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Sertifikatlar</h2>
            {!certs.data ? (
              <div className="skeleton mt-4 h-20" />
            ) : certs.data.certificates.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-line p-6 text-center">
                <p className="font-bold">Hali sertifikat yo'q</p>
                <p className="mt-1 text-sm text-muted">Birorta kursni to'liq tugating — sertifikat avtomatik beriladi.</p>
                <Link href="/courses" className="btn btn-ghost mt-4">
                  Kurs tanlash <ArrowRight className="size-4" />
                </Link>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {certs.data.certificates.map((c) => (
                  <li key={c.code}>
                    <Link href={`/certificate/${c.code}`} className="group flex items-center gap-4 rounded-xl border border-line p-4 transition hover:bg-surface-2/60">
                      <span className={`grid size-12 shrink-0 place-items-center rounded-xl text-white ${paletteOf(c.color).bar}`}>
                        <Award className="size-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold">{c.courseTitle}</p>
                        <p className="text-xs text-muted">
                          {formatDate(c.issuedAt)} · natija {c.score}% · <span className="font-mono">{c.code}</span>
                        </p>
                      </div>
                      <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-extrabold">Eslatmalarim</h2>
            {!notes.data ? (
              <div className="skeleton mt-4 h-20" />
            ) : notes.data.notes.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Dars sahifasida pastdagi &quot;Eslatmalarim&quot; maydoniga yozganlaringiz shu yerda to'planadi.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {notes.data.notes.map((n) => (
                  <li key={`${n.courseId}:${n.lessonId}`}>
                    <Link href={`/learn/${n.courseId}/${n.lessonId}#notes`} className="block rounded-xl border border-line p-4 transition hover:bg-surface-2/60">
                      <p className="text-xs font-semibold text-muted">
                        {n.courseTitle} · {n.lessonTitle}
                      </p>
                      <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm">{n.text}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside>
          <form onSubmit={save} className="card space-y-5 p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold">Sozlamalar</h2>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Ism</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={60} required />
            </label>
            <div>
              <span className="mb-1.5 block text-sm font-bold">Kunlik maqsad</span>
              <div className="grid grid-cols-3 gap-2">
                {GOALS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`rounded-lg border py-2 text-sm font-bold transition ${goal === g ? "border-fg bg-fg text-bg" : "border-line hover:bg-surface-2"}`}
                  >
                    {g} daq
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={!dirty || saving || name.trim().length < 2} className="btn w-full bg-fg text-bg hover:opacity-90">
              {saving && <Loader2 className="size-4 animate-spin" />} Saqlash
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
