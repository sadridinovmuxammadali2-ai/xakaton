import type { ColorKey } from "./types";

type Palette = {
  /** Gradient fon (kurs muqovasi) */
  grad: string;
  /** Yumshoq belgi (chip) */
  soft: string;
  /** Progress bar */
  bar: string;
  /** Matn rangi */
  text: string;
  hex: string;
};

// Tailwind to'liq sinf nomlarini fayldan o'qiydi, shuning uchun ular to'liq yozilgan.
export const COLORS: Record<ColorKey, Palette> = {
  indigo: {
    grad: "from-indigo-500 to-violet-600",
    soft: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-300",
    bar: "bg-indigo-500",
    text: "text-indigo-600 dark:text-indigo-300",
    hex: "#6366f1",
  },
  sky: {
    grad: "from-sky-500 to-cyan-500",
    soft: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
    bar: "bg-sky-500",
    text: "text-sky-600 dark:text-sky-300",
    hex: "#0ea5e9",
  },
  violet: {
    grad: "from-violet-500 to-fuchsia-600",
    soft: "bg-violet-500/10 text-violet-600 dark:text-violet-300",
    bar: "bg-violet-500",
    text: "text-violet-600 dark:text-violet-300",
    hex: "#8b5cf6",
  },
  emerald: {
    grad: "from-emerald-500 to-teal-600",
    soft: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    bar: "bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-300",
    hex: "#10b981",
  },
  rose: {
    grad: "from-rose-500 to-orange-500",
    soft: "bg-rose-500/10 text-rose-600 dark:text-rose-300",
    bar: "bg-rose-500",
    text: "text-rose-600 dark:text-rose-300",
    hex: "#f43f5e",
  },
  amber: {
    grad: "from-amber-400 to-orange-500",
    soft: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    bar: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-300",
    hex: "#f59e0b",
  },
};

export const paletteOf = (c: ColorKey | undefined) => COLORS[c ?? "indigo"];
