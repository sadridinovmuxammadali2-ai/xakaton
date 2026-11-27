"use client";

import { usePathname } from "next/navigation";

/** Berilgan sahifalarda bolalarni yashiradi (masalan, chat sahifasida footer). */
export default function HideOn({ paths, children }: { paths: string[]; children: React.ReactNode }) {
  const pathname = usePathname();
  if (paths.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;
  return <>{children}</>;
}
