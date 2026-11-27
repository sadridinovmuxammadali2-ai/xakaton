import { Brain, Flame, Gem, Lock, Rocket, Star, Target, Trophy, Zap } from "lucide-react";
import type { Badge, BadgeTier } from "@/lib/types";

const ICONS = { rocket: Rocket, gem: Gem, flame: Flame, brain: Brain, target: Target, zap: Zap, trophy: Trophy, star: Star };

export const TIERS: Record<BadgeTier, { label: string; hex: string; solid: string; soft: string }> = {
  common: { label: "Oddiy", hex: "#0ea5e9", solid: "bg-sky-500", soft: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  rare: { label: "Kamyob", hex: "#8b5cf6", solid: "bg-violet-500", soft: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
  epic: { label: "Noyob", hex: "#f59e0b", solid: "bg-amber-500", soft: "bg-amber-500/10 text-amber-700 dark:text-amber-300" },
};

/** Nishon ikonkasi: atrofida progress halqasi, olinganda to'liq rangli. */
export default function BadgeMedal({ badge, size = 52 }: { badge: Badge; size?: number }) {
  const Icon = ICONS[badge.icon] ?? Star;
  const tier = TIERS[badge.tier];
  const stroke = Math.max(3, size / 16);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ratio = badge.earned ? 1 : badge.current / badge.target;
  const inner = size - stroke * 2 - size * 0.12;

  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        {ratio > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={tier.hex}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - ratio)}
            style={{ transition: "stroke-dashoffset .8s ease" }}
          />
        )}
      </svg>
      <span
        className={`grid place-items-center rounded-full ${badge.earned ? `${tier.solid} text-white` : "bg-surface-2 text-muted"}`}
        style={{ width: inner, height: inner }}
      >
        <Icon style={{ width: inner * 0.46, height: inner * 0.46 }} strokeWidth={2.2} />
      </span>
      {!badge.earned && ratio === 0 && (
        <span className="absolute -bottom-0.5 -right-0.5 grid size-[18px] place-items-center rounded-full border-2 border-surface bg-surface-2 text-muted">
          <Lock className="size-2.5" strokeWidth={3} />
        </span>
      )}
    </div>
  );
}
