"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import type { Badge } from "@/lib/types";
import BadgeMedal, { TIERS } from "./BadgeMedal";
import Modal from "./Modal";

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

export function formatDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}-${MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}

type Filter = "all" | "earned" | "progress";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Hammasi" },
  { id: "progress", label: "Jarayonda" },
  { id: "earned", label: "Olingan" },
];

export default function Achievements({ badges }: { badges: Badge[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const earned = badges.filter((b) => b.earned).length;
  const totalReward = badges.filter((b) => b.earned).reduce((s, b) => s + b.reward, 0);
  // Olinmaganlar ichida eng yaqini — "keyingi maqsad".
  const next = badges.filter((b) => !b.earned).sort((a, b) => b.current / b.target - a.current / a.target)[0];

  const list = badges.filter((b) => (filter === "earned" ? b.earned : filter === "progress" ? !b.earned : true));
  const open = badges.find((b) => b.id === openId) ?? null;

  return (
    <section className="card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold">Yutuqlar</h2>
          <p className="mt-0.5 text-sm text-muted">
            {earned} / {badges.length} ochilgan · {totalReward} XP mukofot olingan
          </p>
        </div>
        <div className="flex rounded-lg border border-line bg-surface-2/50 p-0.5" role="tablist" aria-label="Yutuqlar filtri">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                filter === f.id ? "bg-surface text-fg shadow-sm" : "text-muted hover:text-fg"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-fg transition-all duration-700" style={{ width: `${(earned / badges.length) * 100}%` }} />
      </div>

      {next && filter !== "earned" && (
        <button
          type="button"
          onClick={() => setOpenId(next.id)}
          className="mt-5 flex w-full items-center gap-4 rounded-xl border border-line p-4 text-left transition hover:bg-surface-2/60"
        >
          <BadgeMedal badge={next} size={48} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Keyingi maqsad</p>
            <p className="truncate font-bold">
              {next.title} <span className="font-medium text-muted">— {next.desc.toLowerCase()}</span>
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full" style={{ width: `${(next.current / next.target) * 100}%`, background: TIERS[next.tier].hex }} />
              </div>
              <span className="text-xs font-bold tabular-nums text-muted">
                {next.current}/{next.target}
              </span>
            </div>
          </div>
          <span className="hidden text-xs font-bold text-muted sm:block">+{next.reward} XP</span>
        </button>
      )}

      {list.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
          {filter === "earned" ? "Hali yutuq ochilmagan. Birinchi darsni yakunlang — birinchi yutuq shu yerda paydo bo'ladi." : "Barcha yutuqlar ochilgan. Zo'r natija!"}
        </p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {list.map((b) => {
            const pct = Math.round((b.current / b.target) * 100);
            return (
              <li key={b.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(b.id)}
                  className="group flex h-full w-full flex-col items-center rounded-xl border border-line p-4 text-center transition hover:-translate-y-0.5 hover:border-fg/20 hover:shadow-md"
                >
                  <BadgeMedal badge={b} size={56} />
                  <p className={`mt-3 text-sm font-bold ${b.earned ? "" : "text-fg/80"}`}>{b.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted">{b.desc}</p>
                  <span className="mt-auto pt-3 text-[11px] font-semibold">
                    {b.earned ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <Check className="size-3" strokeWidth={3} /> Olingan
                      </span>
                    ) : (
                      <span className="tabular-nums text-muted">
                        {b.current}/{b.target} · {pct}%
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <Modal open={Boolean(open)} onClose={() => setOpenId(null)} label={open?.title ?? "Yutuq"}>
        {open && <BadgeDetails badge={open} onAction={() => setOpenId(null)} />}
      </Modal>
    </section>
  );
}

function BadgeDetails({ badge, onAction }: { badge: Badge; onAction: () => void }) {
  const tier = TIERS[badge.tier];
  return (
    <div className="flex flex-col items-center text-center">
      <BadgeMedal badge={badge} size={96} />
      <span className={`mt-4 rounded-md px-2 py-0.5 text-[11px] font-bold ${tier.soft}`}>{tier.label}</span>
      <h3 className="mt-2 text-xl font-extrabold">{badge.title}</h3>
      <p className="mt-1 text-sm text-muted">{badge.desc}</p>

      <div className="mt-5 w-full rounded-xl bg-surface-2/60 p-4 text-left">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-muted">Progress</span>
          <span className="tabular-nums">
            {badge.current} / {badge.target}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(badge.current / badge.target) * 100}%`, background: tier.hex }} />
        </div>
        <div className="mt-3 flex justify-between text-xs">
          <span className="text-muted">Mukofot</span>
          <span className="font-bold">+{badge.reward} XP</span>
        </div>
      </div>

      {badge.earned && badge.earnedAt ? (
        <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
          <Check className="size-4" strokeWidth={3} /> {formatDate(badge.earnedAt)} da olingan
        </p>
      ) : (
        <Link href={badge.action.href} onClick={onAction} className="btn mt-5 w-full bg-fg text-bg hover:opacity-90">
          {badge.action.label} <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
