"use client";

// components/Navbar.tsx
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const menu = [
  { href: "/", label: "Beranda", icon: "🏠" },
  { href: "/event", label: "Event", icon: "🎪" },
  { href: "/favorit", label: "Favorit", icon: "❤" },
  { href: "/pesanan", label: "Pesanan", icon: "🎟" },
  { href: "/tentang", label: "Tentang", icon: "✨" },
  { href: "/kontak", label: "Kontak", icon: "💬" },
  { href: "/admin", label: "Admin", icon: "⚙" },
];

const warnaHp = [
  "from-amber-400/20 to-orange-500/10 border-amber-400/20",
  "from-pink-500/20 to-rose-500/10 border-pink-500/20",
  "from-violet-500/20 to-purple-500/10 border-violet-500/20",
  "from-cyan-400/20 to-blue-500/10 border-cyan-400/20",
  "from-emerald-400/20 to-teal-500/10 border-emerald-400/20",
  "from-yellow-400/20 to-amber-500/10 border-yellow-400/20",
  "from-zinc-400/20 to-slate-500/10 border-white/20",
];

function bacaArray(kunci: string): unknown[] {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci) || "[]");
    return Array.isArray(isi) ? isi : [];
  } catch {
    return [];
  }
}

function hitungFavorit() {
  const gabung = [
    ...bacaArray("eventku-favorit"),
    ...bacaArray("favorit-eventku"),
    ...bacaArray("favorit"),
  ];
  return new Set(
    gabung.map(Number).filter((n) => Number.isInteger(n) && n > 0)
  ).size;
}

function hitungPesanan() {
  const gabung = [
    ...bacaArray("pesanan-eventku"),
    ...bacaArray("eventku-pesanan"),
  ];
  const kunci = new Set<string>();
  for (const item of gabung) {
    if (item && typeof item === "object") {
      const nomor = (item as { nomor?: unknown }).nomor;
      if (typeof nomor === "string" && nomor) kunci.add(nomor);
    }
  }
  return kunci.size || gabung.length;
}

function menuAktif(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/event") {
    return pathname.startsWith("/event") || pathname.startsWith("/pesan");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname() ?? "/";
  const [jumlahFavorit, setJumlahFavorit] = useState(0);
  const [jumlahPesanan, setJumlahPesanan] = useState(0);
  const [bukaMenu, setBukaMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const refresh = () => {
      setJumlahFavorit(hitungFavorit());
      setJumlahPesanan(hitungPesanan());
    };
    refresh();
    setBukaMenu(false);

    window.addEventListener("pesanan-berubah", refresh);
    window.addEventListener("favorit-berubah", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("pesanan-berubah", refresh);
      window.removeEventListener("favorit-berubah", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [pathname]);

  useEffect(() => {
    if (!bukaMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBukaMenu(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bukaMenu]);

  const badgeUntuk = (href: string) =>
    href === "/favorit"
      ? jumlahFavorit
      : href === "/pesanan"
        ? jumlahPesanan
        : 0;

  return (
    <header className="sticky top-0 z-50 w-full">
      <div
        className="h-1 w-full animate-[rainbow_6s_linear_infinite] bg-[linear-gradient(90deg,#f43f5e,#f97316,#eab308,#22c55e,#06b6d4,#8b5cf6,#f43f5e)] bg-size-[200%_100%]"
        aria-hidden="true"
      />

      <div
        className={`relative w-full border-b transition-all duration-500 ${
          scrolled
            ? "border-white/10 bg-[#120826]/95 shadow-[0_20px_60px_-15px_rgba(139,92,246,0.5)] backdrop-blur-xl"
            : "border-white/5 bg-[#1A0B2E]/95 backdrop-blur-xl"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-20 left-[10%] h-32 w-72 rounded-full bg-fuchsia-500/25 blur-2xl" />
          <div className="absolute -top-20 right-[20%] h-32 w-72 rounded-full bg-orange-500/25 blur-2xl" />
          <div className="absolute -top-20 left-[45%] h-24 w-56 rounded-full bg-cyan-400/15 blur-2xl" />
        </div>

        <div className="relative mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link
            href="/"
            aria-label="EventKu, ke Beranda"
            className="group flex shrink-0 items-center gap-3"
          >
            <span className="relative">
              <span
                className="absolute inset-0 rounded-2xl bg-linear-to-br from-amber-400 via-pink-500 to-violet-600 opacity-70 blur-md transition group-hover:blur-lg"
                aria-hidden="true"
              />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-amber-300 via-orange-500 to-pink-600 text-xl font-black text-white shadow-lg ring-1 ring-white/30 transition duration-300 group-hover:-rotate-6 group-hover:scale-105">
                E
                <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-[#1A0B2E] bg-amber-300" />
                </span>
              </span>
            </span>
            <span className="leading-none">
              <span className="block text-xl font-black tracking-tight text-white">
                Event
                <span className="bg-linear-to-r from-amber-300 via-pink-400 to-violet-400 bg-clip-text text-transparent">
                  Ku
                </span>
              </span>
              <span className="mt-1 hidden items-center gap-1.5 text- font-bold tracking-[0.22em] text-white/60 min-:flex">
                <span className="h-1 w-1 rounded-full bg-emerald-400" aria-hidden="true" />
                JELAJAHI • PESAN • HADIR
              </span>
            </span>
          </Link>

          <nav
            aria-label="Menu utama"
            className="mx-auto hidden items-center gap-1 rounded-full border border-white/10 bg-white/6 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-xl lg:flex"
          >
            {menu.map((m) => {
              const aktif = menuAktif(pathname, m.href);
              const badge = badgeUntuk(m.href);
              const isAdmin = m.href === "/admin";
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  aria-current={aktif ? "page" : undefined}
                  className={`relative flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-all duration-300 ${
                    aktif
                      ? "bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 text-white shadow-[0_8px_20px_-5px_rgba(249,115,22,0.6)]"
                      : isAdmin
                        ? "bg-white/10 text-amber-300 ring-1 ring-amber-400/30 hover:bg-amber-400 hover:text-white"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span aria-hidden="true">{m.icon}</span>
                  {m.label}
                  {badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2A1B52] px-1 text- font-black text-white ring-1 ring-white/20">
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/favorit"
              aria-label={`Favorit, ${jumlahFavorit} event tersimpan`}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-base transition hover:scale-105 hover:border-pink-400/40 hover:bg-pink-500/20"
            >
              <span aria-hidden="true">❤</span>
              {jumlahFavorit > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-linear-to-r from-pink-500 to-rose-500 px-1 text- font-black text-white ring-2 ring-[#1A0B2E]">
                  {jumlahFavorit > 99 ? "99+" : jumlahFavorit}
                </span>
              )}
            </Link>

            <Link
              href="/event"
              className="group relative hidden min-h-11 items-center overflow-hidden rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-5 py-2.5 text-sm font-black text-white shadow-[0_10px_30px_-8px_rgba(249,115,22,0.7)] transition hover:scale-[1.03] sm:flex"
            >
              <span className="relative z-10">Cari Event →</span>
              <span
                className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition duration-700 group-hover:translate-x-full"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => setBukaMenu((v) => !v)}
              aria-label={bukaMenu ? "Tutup menu" : "Buka menu"}
              aria-expanded={bukaMenu}
              aria-controls="menu-hp"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#2A1B52] text-base font-black text-white transition hover:border-amber-400/50 lg:hidden"
            >
              <span aria-hidden="true">{bukaMenu ? "✕" : "☰"}</span>
            </button>
          </div>
        </div>

        {bukaMenu && (
          <div
            id="menu-hp"
            className="relative max-h-[calc(100dvh-4.25rem)] overflow-y-auto border-t border-white/10 bg-[#150A2A] px-4 pb-5 pt-3 lg:hidden"
          >
            <nav aria-label="Menu HP" className="grid grid-cols-2 gap-2.5">
              {menu.map((m, i) => {
                const aktif = menuAktif(pathname, m.href);
                const badge = badgeUntuk(m.href);
                const isAdmin = m.href === "/admin";
                return (
                  <Link
                    key={m.href}
                    href={m.href}
                    aria-current={aktif ? "page" : undefined}
                    className={`flex min-h-14 items-center justify-between gap-2 rounded-2xl border bg-linear-to-br p-3.5 transition active:scale-[0.97] ${
                      aktif
                        ? "border-white/30 bg-white/10"
                        : warnaHp[i % warnaHp.length]
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-base"
                        aria-hidden="true"
                      >
                        {m.icon}
                      </span>
                      <span
                        className={`truncate text-sm font-bold ${
                          aktif
                            ? "text-white"
                            : isAdmin
                              ? "text-amber-300"
                              : "text-white/90"
                        }`}
                      >
                        {m.label}
                      </span>
                    </span>
                    {badge > 0 ? (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-pink-500 px-1.5 text- font-black text-white">
                        {badge > 99 ? "99+" : badge}
                      </span>
                    ) : (
                      <span className="shrink-0 text-white/30" aria-hidden="true">
                        ›
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/event"
              className="mt-3 flex min-h-12 items-center justify-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-3.5 text-center text-sm font-black text-white shadow-lg shadow-pink-500/30"
            >
              🎪 Cari Event Sekarang
            </Link>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes rainbow {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: 200% 50%;
          }
        }
      `}</style>
    </header>
  );
}