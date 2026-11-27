import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/lib/toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HideOn from "@/components/HideOn";
import CommandPalette from "@/components/CommandPalette";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const mono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Ziyo — aqlli ta'lim platformasi", template: "%s · Ziyo" },
  description:
    "Ziyo — o'zbek tilidagi AI repetitor, gamifikatsiya, mikro-darslar va shaxsiy o'quv reja bilan o'qishni odatga aylantiradigan ta'lim platformasi.",
  keywords: ["ta'lim", "onlayn kurs", "AI repetitor", "o'zbek tili", "edtech", "gamifikatsiya"],
  openGraph: {
    title: "Ziyo — aqlli ta'lim platformasi",
    description: "Bilimni o'yinga aylantiring: AI repetitor, XP, streak va shaxsiy reja.",
    locale: "uz_UZ",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#080a14" },
  ],
};

// Sahifa yuklanishidan oldin mavzuni qo'llaydi — "yaltirash" (flash) bo'lmaydi.
const themeScript = `try{var t=localStorage.getItem('ziyo-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${manrope.variable} ${mono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Script id="ziyo-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <AuthProvider>
          <ToastProvider>
            <Navbar />
            <CommandPalette />
            <main className="flex-1">{children}</main>
            <HideOn paths={["/tutor"]}>
              <Footer />
            </HideOn>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
