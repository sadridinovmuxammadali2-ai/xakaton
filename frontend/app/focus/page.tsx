"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import type { Badge, User } from "@/lib/types";
import RequireAuth from "@/components/RequireAuth";

const PRESETS = [
  { min: 1, label: "1 daq", hint: "demo" },
  { min: 15, label: "15 daq", hint: "qisqa" },
  { min: 25, label: "25 daq", hint: "pomodoro" },
  { min: 45, label: "45 daq", hint: "chuqur" },
];

const TIPS = [
  "📵 Telefonni ovozsiz rejimga qo'ying yoki boshqa xonaga olib chiqing.",
  "💧 Yoningizda bir stakan suv bo'lsin — miya suvsizlanishni yoqtirmaydi.",
  "🎯 Boshlashdan oldin bitta aniq maqsad qo'ying: \"Funksiyalar darsini tugataman\".",
  "🪟 Har sessiyadan keyin 5 daqiqa tanaffus qiling va ko'zingizni dam oldiring.",
];

type Status = "idle" | "running" | "paused";

export default function FocusPage() {
  return (
    <RequireAuth>
      <Focus />
    </RequireAuth>
  );
}

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.25, 0.5].forEach((t, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = [660, 880, 1100][i];
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.25);
    });
  } catch {}
}

const fmt = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function Focus() {
  const { setUser } = useAuth();
  const { toast, celebrate, unlock } = useToast();
  const [minutes, setMinutes] = useState(25);
  const [status, setStatus] = useState<Status>("idle");
  const [endAt, setEndAt] = useState(0);
  const [left, setLeft] = useState(25 * 60_000);
  const [sessions, setSessions] = useState<{ at: string; min: number; xp: number }[]>([]);
  const [tip] = useState(() => TIPS[new Date().getMinutes() % TIPS.length]);
  const completing = useRef(false);

  const total = minutes * 60_000;
  const progress = 1 - left / total;

  useEffect(() => {
    document.title = status === "running" ? `${fmt(left)} · Fokus` : "Fokus rejimi · Ziyo";
    return () => {
      document.title = "Ziyo — aqlli ta'lim platformasi";
    };
  }, [left, status]);

  async function complete() {
    if (completing.current) return;
    completing.current = true;
    setStatus("idle");
    beep();
    try {
      const r = await api<{ xpEarned: number; newBadges: Badge[]; user: User }>("/focus/log", { method: "POST", json: { minutes } });
      setUser(r.user);
      setSessions((s) => [{ at: new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }), min: minutes, xp: r.xpEarned }, ...s]);
      toast({ icon: <Timer className="size-4" />, title: `Sessiya yakunlandi · +${r.xpEarned} XP`, desc: `${minutes} daqiqa diqqat bilan o'qidingiz` });
      if (r.newBadges.length) unlock(r.newBadges);
      else celebrate();
    } catch (e) {
      toast({ icon: <AlertCircle className="size-4" />, title: "Saqlab bo'lmadi", desc: e instanceof Error ? e.message : "" });
    } finally {
      setLeft(minutes * 60_000);
      completing.current = false;
    }
  }

  // Taymer: qolgan vaqt Date.now() bo'yicha hisoblanadi, shuning uchun fon rejimida ham aniq.
  useEffect(() => {
    if (status !== "running") return;
    const id = setInterval(() => {
      const remaining = endAt - Date.now();
      if (remaining <= 0) {
        clearInterval(id);
        setLeft(0);
        complete();
      } else {
        setLeft(remaining);
      }
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, endAt]);

  function choose(min: number) {
    if (status === "running") return;
    setMinutes(min);
    setLeft(min * 60_000);
    setStatus("idle");
  }

  function startPause() {
    if (status === "running") {
      setStatus("paused");
      setLeft(Math.max(0, endAt - Date.now()));
    } else {
      setEndAt(Date.now() + left);
      setStatus("running");
    }
  }

  function reset() {
    setStatus("idle");
    setLeft(total);
  }

  const R = 132;
  const C = 2 * Math.PI * R;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-linear-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/30">
          <Timer className="size-8" />
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Fokus rejimi</h1>
        <p className="mt-2 text-muted">Pomodoro usuli: diqqat bilan o'qigan har daqiqa uchun +1 XP (sessiyaga 60 XP gacha).</p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section className="card relative overflow-hidden p-6 sm:p-10">
          <div
            className={`pointer-events-none absolute inset-0 bg-radial from-emerald-500/15 to-transparent to-70% transition-opacity duration-1000 ${status === "running" ? "opacity-100" : "opacity-0"}`}
          />
          <div className="relative flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Davomiylik">
            {PRESETS.map((p) => (
              <button
                key={p.min}
                type="button"
                role="radio"
                aria-checked={minutes === p.min}
                disabled={status === "running"}
                onClick={() => choose(p.min)}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition disabled:opacity-50 ${
                  minutes === p.min ? "bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25" : "border border-line bg-surface text-muted hover:text-fg"
                }`}
              >
                {p.label} <span className="font-medium opacity-70">· {p.hint}</span>
              </button>
            ))}
          </div>

          <div className="relative mx-auto mt-10 grid size-[300px] place-items-center">
            <svg viewBox="0 0 300 300" className="absolute inset-0 -rotate-90" aria-hidden>
              <defs>
                <linearGradient id="focus-g" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#10b981" />
                  <stop offset="1" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <circle cx="150" cy="150" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
              <circle
                cx="150"
                cy="150"
                r={R}
                fill="none"
                stroke="url(#focus-g)"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - progress)}
                style={{ transition: "stroke-dashoffset .25s linear" }}
              />
            </svg>
            <div className="text-center">
              <p className="font-mono text-6xl font-bold tabular-nums tracking-tight" role="timer" aria-live="off">
                {fmt(left)}
              </p>
              <p className="mt-2 text-sm font-semibold text-muted">
                {status === "running" ? "Diqqat jamlang…" : status === "paused" ? "Pauza" : "Tayyormisiz?"}
              </p>
            </div>
          </div>

          <div className="relative mt-10 flex justify-center gap-3">
            <button type="button" onClick={startPause} className="btn btn-primary !from-emerald-500 !to-teal-500 !px-8 !py-3.5 text-base !shadow-emerald-500/30">
              {status === "running" ? <Pause className="size-5" /> : <Play className="size-5 fill-current" />}
              {status === "running" ? "Pauza" : status === "paused" ? "Davom etish" : "Boshlash"}
            </button>
            <button type="button" onClick={reset} disabled={status === "idle" && left === total} className="btn btn-ghost !py-3.5" aria-label="Qayta boshlash">
              <RotateCcw className="size-5" />
            </button>
          </div>
        </section>

        <aside className="space-y-6">
          <div className="card p-6">
            <h2 className="font-extrabold">Bugungi sessiyalar</h2>
            {sessions.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Hali sessiya yo'q. Birinchisini boshlang! Tez sinash uchun &quot;1 daq · demo&quot; ni tanlang.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {sessions.map((s, i) => (
                  <li key={i} className="animate-pop flex items-center justify-between rounded-xl bg-surface-2/70 px-3.5 py-2.5 text-sm">
                    <span className="font-semibold">
                      🎯 {s.min} daq <span className="text-muted">· {s.at}</span>
                    </span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">+{s.xp} XP</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="card p-6">
            <h2 className="font-extrabold">Maslahat</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{tip}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
