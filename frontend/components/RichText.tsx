import { Fragment } from "react";

/** **qalin** va `kod` belgilarini ko'rsatadi. */
function inline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} className="font-extrabold">{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`"))
      return (
        <code key={i} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em]">
          {p.slice(1, -1)}
        </code>
      );
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** AI repetitor javoblari uchun yengil markdown: kod bloklari, ro'yxatlar, qalin matn. */
export default function RichText({ text }: { text: string }) {
  const segments = text.split(/```(?:\w+)?\n?([\s\S]*?)```/g);
  return (
    <div className="min-w-0 space-y-2.5 break-words">
      {segments.map((seg, i) => {
        if (i % 2 === 1) {
          return (
            <pre key={i} className="overflow-x-auto rounded-xl bg-[#0b1020] p-3.5 font-mono text-[13px] leading-6 text-slate-200">
              {seg.trim()}
            </pre>
          );
        }
        const lines = seg.split("\n");
        const out: React.ReactNode[] = [];
        let bullets: string[] = [];
        const flush = (key: string) => {
          if (!bullets.length) return;
          out.push(
            <ul key={key} className="space-y-1.5">
              {bullets.map((b, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{inline(b)}</span>
                </li>
              ))}
            </ul>,
          );
          bullets = [];
        };
        lines.forEach((line, j) => {
          const m = line.match(/^\s*[•\-*]\s+(.*)$/);
          if (m) {
            bullets.push(m[1]);
            return;
          }
          flush(`${i}-${j}-ul`);
          if (line.trim()) out.push(<p key={`${i}-${j}`}>{inline(line)}</p>);
        });
        flush(`${i}-end`);
        return <Fragment key={i}>{out}</Fragment>;
      })}
    </div>
  );
}
