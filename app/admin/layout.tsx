// app/admin/layout.tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { keluar } from "@/app/login/actions";
import { pastikanAdmin } from "@/lib/sesi";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s • Admin EventKu" },
  robots: { index: false, follow: false },
};

const menu =
  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-white/10 px-4 py-2 text-xs font-black ring-1 ring-white/10 transition hover:bg-white hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 sm:text-sm";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await pastikanAdmin();

  return (
    <div
      className="min-h-screen w-full bg-[#120826] text-white"
      style={{ colorScheme: "dark" }}
    >
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1E103A]/95 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/admin"
                aria-label="Dashboard admin EventKu"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-lg font-black shadow-lg"
              >
                E
              </Link>
              <div className="min-w-0">
                <p className="truncate text-base font-black leading-tight">
                  Panel Admin{" "}
                  <span className="bg-linear-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
                    EventKu
                  </span>
                </p>
                <p className="truncate text-xs text-white/50">
                  Kelola event &amp; pesanan
                </p>
              </div>
            </div>

            <form action={keluar} className="shrink-0">
              <button
                type="submit"
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-linear-to-r from-red-500 to-rose-500 px-4 py-2 text-xs font-black shadow-lg transition hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 sm:text-sm"
              >
                🚪 Keluar
              </button>
            </form>
          </div>

          <nav
            aria-label="Menu admin"
            className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            <Link href="/admin" className={menu}>
              📊 Dashboard
            </Link>
            <Link href="/admin/event" className={menu}>
              🎪 Event
            </Link>
            <Link href="/admin/pesanan" className={menu}>
              🧾 Pesanan
            </Link>
            <Link href="/" className={menu}>
              🏠 Lihat Web
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        {children}
      </div>
    </div>
  );
}