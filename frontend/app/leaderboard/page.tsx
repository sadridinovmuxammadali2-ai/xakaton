"use client";

import { useState } from "react";
import { Crown, Flame, Trophy } from "lucide-react";
import { useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { LeaderRow } from "@/lib/types";

type Board = { period: "week" | "all"; top: LeaderRow[]; me: LeaderRow | null; total: number };

const PODIUM = [
  { place: 1, h: "h-36", ring: "ring-amber-400", medal: "🥇", grad: "from-amber-400/30 to-amber-400/5" },
  { place: 2, h: "h-28", ring: "ring-slate-300", medal: "🥈", grad: "from-slate-300/30 to-slate-300/5" },
  { place: 3, h: "h-20", ring: "ring-orange-400", medal: "🥉", grad: "from-orange-400/30 to-orange-400/5" },
];

function Avatar({ row, size = 44 }: { row: LeaderRow; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-extrabold text-white" style={{ width: size, height: size, background: row.avatar, fontSize: size * 0.38 }}>
      {row.name.charAt(0)}
    </span>
  );
}

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const [period, setPeriod] = useState<"week" | "all">("week");
  const { data } = useApi<Board>(loading ? null : `/leaderboard?period=${period}&u=${user?.id ?? "guest"}`);

  const top3 = data?.top.slice(0, 3) ?? [];
  // Podium tartibi: 2 — 1 — 3
  const podium = [top3[1], top3[0], top3[2]];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-xl shadow-amber-500/30">
          <Trophy className="size-8" />
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight">Reyting</h1>
        <p className="mt-2 text-muted">Eng faol talabalar. XP to'plang va yuqoriga chiqing!</p>
        <div className="mx-auto mt-6 inline-flex rounded-xl border border-line bg-surface p-1">
          {(["week", "all"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-5 py-2 text-sm font-bold transition ${period === p ? "bg-linear-to-r from-indigo-600 to-violet-600 text-white shadow" : "text-muted hover:text-fg"}`}
            >
              {p === "week" ? "Shu hafta" : "Barcha vaqt"}
            </button>
          ))}
        </div>
      </header>

      {!data ? (
        <div className="mt-10 space-y-3">
          <div className="skeleton h-56" />
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="skeleton h-16" />
          ))}
        </div>
      ) : (
        <>
          <section className="mt-10 grid grid-cols-3 items-end gap-3 sm:gap-5">
            {podium.map((row, i) => {
              if (!row) return <div key={i} />;
              const cfg = PODIUM[row.rank - 1];
              const isMe = row.id === user?.id;
              return (
                <div key={row.id} className="animate-fade-up flex flex-col items-center" style={{ animationDelay: `${i * 120}ms` }}>
                  {row.rank === 1 && <Crown className="mb-1 size-7 text-amber-400" />}
                  <div className={`rounded-full ring-4 ${cfg.ring} ring-offset-4 ring-offset-bg`}>
                    <Avatar row={row} size={row.rank === 1 ? 72 : 58} />
                  </div>
                  <p className="mt-3 line-clamp-1 text-center text-sm font-extrabold">
                    {row.name} {isMe && <span className="text-indigo-500">(siz)</span>}
                  </p>
                  <p className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{row.xp} XP</p>
                  <div className={`mt-3 grid w-full ${cfg.h} place-items-start justify-center rounded-t-2xl bg-linear-to-b ${cfg.grad} pt-3 text-3xl`}>
                    {cfg.medal}
                  </div>
                </div>
              );
            })}
          </section>

          <section className="card mt-2 divide-y divide-line overflow-hidden">
            {data.top.slice(3).map((row) => {
              const isMe = row.id === user?.id;
              return (
                <div key={row.id} className={`flex items-center gap-4 px-5 py-3.5 ${isMe ? "bg-indigo-500/10" : ""}`}>
                  <span className="w-6 text-center text-sm font-extrabold text-muted">{row.rank}</span>
                  <Avatar row={row} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">
                      {row.name} {isMe && <span className="text-sm text-indigo-500">(siz)</span>}
                    </p>
                    <p className="text-xs text-muted">{row.level}-daraja</p>
                  </div>
                  {row.streak > 0 && (
                    <span className="hidden items-center gap-1 text-xs font-bold text-orange-500 sm:flex">
                      <Flame className="size-3.5" /> {row.streak}
                    </span>
                  )}
                  <span className="w-20 text-right font-extrabold">{row.xp} XP</span>
                </div>
              );
            })}
          </section>

          {data.me && data.me.rank > data.top.length && (
            <div className="card mt-4 flex items-center gap-4 border-indigo-500/40 bg-indigo-500/10 px-5 py-3.5">
              <span className="w-6 text-center text-sm font-extrabold">{data.me.rank}</span>
              <Avatar row={data.me} size={40} />
              <p className="flex-1 font-bold">Siz</p>
              <span className="font-extrabold">{data.me.xp} XP</span>
            </div>
          )}
          {!user && <p className="mt-6 text-center text-sm text-muted">O'z o'rningizni ko'rish uchun tizimga kiring.</p>}
        </>
      )}
    </div>
  );
}
