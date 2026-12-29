// app/layout.tsx
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SplashScreen from "@/components/SplashScreen";
import { KATEGORI_EVENT } from "@/data/events";

export const metadata: Metadata = {
  title: "EventKu - Jelajahi, Pesan, Hadir",
  description: "Semua event sekolah dalam satu tempat",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#120826",
};

const IKON_KATEGORI: Record<string, string> = {
  Workshop: "💻",
  Musik: "🎵",
  Olahraga: "⚽",
  Bazar: "🛍",
  Lomba: "🏆",
  Seminar: "🎤",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body
        className="min-h-screen overflow-x-hidden bg-[#120826] text-white antialiased"
        style={{ colorScheme: "dark" }}
      >
        <SplashScreen />

        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#120826]"
        >
          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-600/25 blur-3xl" />
          <div className="absolute -right-32 top-[30%] h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute -bottom-32 left-[30%] h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-size-[60px_60px] mask-[radial-gradient(ellipse_at_top,black_20%,transparent_80%)]" />
        </div>

        <Navbar />

        <main className="w-full">{children}</main>

        <footer className="relative w-full overflow-hidden border-t border-white/10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -top-20 left-1/4 h-56 w-96 rounded-full bg-violet-600/30 blur-3xl" />
            <div className="absolute -top-20 right-1/4 h-56 w-96 rounded-full bg-pink-500/25 blur-3xl" />
          </div>

          <div className="relative mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6">
            <div className="relative overflow-hidden rounded- bg-linear-to-r from-violet-600 via-pink-500 to-orange-500 p-[1.5px] shadow-[0_30px_60px_-20px_rgba(236,72,153,0.5)]">
              <div className="flex flex-col items-start justify-between gap-5 rounded-[26.5px] bg-[#1A0B2E]/95 px-6 py-7 sm:px-8 md:flex-row md:items-center">
                <div>
                  <p className="text- font-black tracking-[0.2em] text-amber-300">
                    ✨ TANPA RIBET • LANGSUNG HADIR
                  </p>
                  <p className="mt-2 text-2xl font-black leading-tight md:text-3xl">
                    Event Seru Nungguin Kamu,{" "}
                    <span className="bg-linear-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
                      Jangan Sampai Ketinggalan!
                    </span>
                  </p>
                </div>
                <Link
                  href="/event"
                  className="group relative inline-flex min-h-11 shrink-0 items-center overflow-hidden rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3.5 text-sm font-black text-white shadow-lg transition hover:scale-[1.04]"
                >
                  <span className="relative z-10">🎪 Cari Event Sekarang →</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition duration-700 group-hover:translate-x-full"
                  />
                </Link>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
            <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <Link href="/" className="flex flex-wrap items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-amber-300 via-orange-500 to-pink-600 text-xl font-black text-white shadow-[0_10px_25px_-5px_rgba(249,115,22,0.6)]"
                  >
                    E
                  </span>
                  <span className="text-2xl font-black tracking-tight">
                    Event
                    <span className="bg-linear-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
                      Ku
                    </span>
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text- font-black tracking-widest text-amber-300 ring-1 ring-white/20">
                    XII RPL 1
                  </span>
                </Link>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
                  🎪 Semua event sekolah dalam satu tempat. Jelajahi, pesan,
                  hadir. Gak pake ribet, langsung gas!
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1.5 text-xs font-bold text-orange-200">
                    🎪 Event Seru
                  </span>
                  <span className="rounded-full border border-pink-400/30 bg-pink-500/15 px-3 py-1.5 text-xs font-bold text-pink-200">
                    ❤ Favorit
                  </span>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200">
                    🎟 Pesanan Cepat
                  </span>
                </div>
              </div>

              <nav aria-label="Jelajahi">
                <p className="text-xs font-black tracking-[0.2em] text-white/40">
                  JELAJAHI
                </p>
                <ul className="mt-4 space-y-1 text-sm font-bold text-white/75">
                  <li>
                    <Link href="/" className="inline-flex min-h-11 items-center transition hover:text-amber-300">
                      🏠 Beranda
                    </Link>
                  </li>
                  <li>
                    <Link href="/event" className="inline-flex min-h-11 items-center transition hover:text-amber-300">
                      🎪 Semua Event
                    </Link>
                  </li>
                  <li>
                    <Link href="/favorit" className="inline-flex min-h-11 items-center transition hover:text-amber-300">
                      ❤ Favorit Saya
                    </Link>
                  </li>
                  <li>
                    <Link href="/pesanan" className="inline-flex min-h-11 items-center transition hover:text-amber-300">
                      🎟 Pesanan Saya
                    </Link>
                  </li>
                </ul>
              </nav>

              <nav aria-label="Kategori event">
                <p className="text-xs font-black tracking-[0.2em] text-white/40">
                  KATEGORI
                </p>
                <ul className="mt-4 grid grid-cols-2 gap-x-4 text-sm font-bold text-white/75">
                  {KATEGORI_EVENT.map((k) => (
                    <li key={k}>
                      <Link
                        href={`/event?kategori=${encodeURIComponent(k)}`}
                        className="inline-flex min-h-11 items-center transition hover:text-amber-300"
                      >
                        {IKON_KATEGORI[k] ?? "🎪"} {k}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="h-1 w-full bg-[linear-gradient(90deg,#f43f5e,#f97316,#eab308,#22c55e,#06b6d4,#8b5cf6,#f43f5e)]"
          />
          <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-white/50 sm:px-6 md:flex-row md:text-left">
            <p>
              © {new Date().getFullYear()}{" "}
              <span className="font-black text-white">EventKu</span> • Dibuat
              dengan ❤ oleh kelas XII RPL 1
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}