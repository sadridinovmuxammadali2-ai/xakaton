import type { DayStat } from "@/lib/types";

/** Haftalik XP ustunli diagrammasi (kutubxonasiz SVG). */
export function WeekChart({ days }: { days: DayStat[] }) {
  const max = Math.max(40, ...days.map((d) => d.xp));
  const W = 420;
  const H = 190;
  const pad = { t: 22, b: 30, x: 14 };
  const bw = (W - pad.x * 2) / days.length;
  const bar = Math.min(34, bw * 0.58);
  const todayIdx = days.length - 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Oxirgi 7 kunlik XP">
      <defs>
        <linearGradient id="bar-g" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id="bar-today" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#06b6d4" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1={pad.x} x2={W - pad.x} y1={pad.t + (H - pad.t - pad.b) * (1 - f)} y2={pad.t + (H - pad.t - pad.b) * (1 - f)} stroke="var(--line)" strokeDasharray="3 5" />
      ))}
      {days.map((d, i) => {
        const h = Math.max(d.xp > 0 ? 6 : 3, ((H - pad.t - pad.b) * d.xp) / max);
        const x = pad.x + i * bw + (bw - bar) / 2;
        const y = H - pad.b - h;
        return (
          <g key={d.date}>
            <title>{`${d.date}: ${d.xp} XP, ${d.minutes} daq`}</title>
            <rect
              x={x}
              y={y}
              width={bar}
              height={h}
              rx={8}
              fill={d.xp === 0 ? "var(--surface-2)" : i === todayIdx ? "url(#bar-today)" : "url(#bar-g)"}
            />
            {d.xp > 0 && (
              <text x={x + bar / 2} y={y - 7} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--fg)">
                {d.xp}
              </text>
            )}
            <text
              x={x + bar / 2}
              y={H - 9}
              textAnchor="middle"
              fontSize="11"
              fontWeight={i === todayIdx ? 800 : 600}
              fill={i === todayIdx ? "#6366f1" : "var(--muted)"}
            >
              {i === todayIdx ? "Bugun" : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const HEAT = [
  "bg-surface-2",
  "bg-indigo-500/25",
  "bg-indigo-500/50",
  "bg-indigo-500/75",
  "bg-indigo-500",
];

/** GitHub uslubidagi faollik xaritasi. */
export function Heatmap({ days }: { days: { date: string; xp: number; level: number }[] }) {
  // Birinchi ustunni hafta kuni bo'yicha to'ldirish (Dushanbadan boshlanadi).
  const first = new Date(days[0].date + "T00:00:00");
  const offset = (first.getDay() + 6) % 7;
  const cells: ({ date: string; xp: number; level: number } | null)[] = [...Array(offset).fill(null), ...days];

  return (
    <div>
      <div
        className="grid w-full gap-[3px] sm:gap-1"
        style={{ gridAutoFlow: "column", gridTemplateRows: "repeat(7, auto)", gridAutoColumns: "minmax(0, 1fr)" }}
        role="img"
        aria-label="Oxirgi 17 hafta faolligi"
      >
        {cells.map((c, i) =>
          c ? (
            <div key={c.date} title={`${c.date}: ${c.xp} XP`} className={`aspect-square rounded-[3px] ${HEAT[c.level]}`} />
          ) : (
            <div key={`e${i}`} className="aspect-square" />
          ),
        )}
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] font-semibold text-muted">
        Kam
        {HEAT.map((h, i) => (
          <span key={i} className={`size-3.5 rounded-[4px] ${h}`} />
        ))}
        Ko'p
      </div>
    </div>
  );
}
