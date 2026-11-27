"use client";

import { Fragment, useState } from "react";
import { AlertTriangle, Check, Copy, Lightbulb } from "lucide-react";
import type { Block } from "@/lib/types";

const KEYWORDS =
  "def|return|if|elif|else|for|while|in|range|print|True|False|None|const|let|var|function|async|await|class|import|from|new|try|catch|throw|and|or|not|lambda";

/** Juda yengil sintaksis ajratgich (kutubxonasiz). */
function highlight(code: string, lang: string) {
  if (lang === "text") return code;

  const comment =
    lang === "python" ? "#.*" : lang === "html" ? "<!--[\\s\\S]*?-->" : lang === "css" ? "\\/\\*[\\s\\S]*?\\*\\/" : "\\/\\/.*";
  const keyword =
    lang === "html" ? "<\\/?[a-zA-Z][\\w-]*" : lang === "css" ? "[a-z-]+(?=\\s*:)" : `\\b(?:${KEYWORDS})\\b`;
  const re = new RegExp(
    `(${comment})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')|(\\b\\d+(?:\\.\\d+)?\\b)|(${keyword})`,
    "g",
  );

  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(<Fragment key={i++}>{code.slice(last, m.index)}</Fragment>);
    const cls = m[1] ? "text-slate-500 italic" : m[2] ? "text-emerald-400" : m[3] ? "text-amber-300" : "font-semibold text-fuchsia-400";
    out.push(
      <span key={i++} className={cls}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < code.length) out.push(<Fragment key={i++}>{code.slice(last)}</Fragment>);
  return out;
}

function CodeBlock({ lang, text }: { lang: string; text: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-white/5 bg-[#0b1020] shadow-lg">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-3 font-mono text-xs uppercase tracking-wider text-slate-400">{lang}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? "Nusxalandi" : "Nusxa"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13.5px] leading-7 text-slate-200">
        <code>{highlight(text, lang)}</code>
      </pre>
    </div>
  );
}

export default function LessonContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-lesson space-y-5">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return <p key={i}>{b.text}</p>;
          case "list":
            return (
              <ul key={i} className="space-y-2.5">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3 leading-7">
                    <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          case "code":
            return <CodeBlock key={i} lang={b.lang} text={b.text} />;
          case "tip":
            return (
              <aside key={i} className="flex gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <Lightbulb className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                <p className="text-[0.95rem] leading-7">
                  <strong className="font-extrabold text-emerald-700 dark:text-emerald-300">Maslahat. </strong>
                  {b.text}
                </p>
              </aside>
            );
          case "warn":
            return (
              <aside key={i} className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-300" />
                <p className="text-[0.95rem] leading-7">
                  <strong className="font-extrabold text-amber-700 dark:text-amber-300">Diqqat. </strong>
                  {b.text}
                </p>
              </aside>
            );
        }
      })}
    </div>
  );
}
