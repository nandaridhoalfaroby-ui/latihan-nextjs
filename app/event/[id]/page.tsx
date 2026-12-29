// app/event/[id]/page.tsx
export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ambilEvent, ambilEvents } from "@/data/ambil";
import { rupiah } from "@/data/events";
import KartuEvent from "@/components/KartuEvent";

export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) notFound();

  const event = await ambilEvent(eventId);
  if (!event) notFound();

  const kategori = event.kategori || "Event";
  const kuota = Math.max(0, Number(event.kuota) || 0);
  const terisi = Math.max(0, Number(event.terisi) || 0);
  const sisa = Math.max(0, kuota - terisi);
  const habis = sisa <= 0;
  const persenTerisi =
    kuota > 0 ? Math.min(100, Math.round((terisi / kuota) * 100)) : 0;
  const harga = Math.max(0, Number(event.harga) || 0);

  const semua = await ambilEvents().catch(() => []);
  const terkait = (Array.isArray(semua) ? semua : [])
    .filter((e) => e.kategori === event.kategori && e.id !== event.id)
    .slice(0, 3);

  return (
    <div
      className="w-full bg-[#120826] text-white"
      style={{ colorScheme: "dark" }}
    >
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-2 text-xs font-bold text-white/50"
        >
          <Link href="/" className="shrink-0 hover:text-white">
            🏠 Beranda
          </Link>
          <span aria-hidden="true">›</span>
          <Link href="/event" className="shrink-0 hover:text-white">
            🎪 Event
          </Link>
          <span aria-hidden="true">›</span>
          <span className="truncate text-amber-300">{event.judul}</span>
        </nav>

        <div className="relative mt-4 overflow-hidden rounded- border border-white/10 shadow-2xl">
          {event.gambar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.gambar}
              alt={event.judul ?? "Event"}
              referrerPolicy="no-referrer"
              className="h-64 w-full object-cover sm:h-80"
            />
          ) : (
            <div className="flex h-64 w-full flex-col items-center justify-center bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 px-6 sm:h-80">
              <p className="text-6xl drop-shadow-lg" aria-hidden="true">
                🎪
              </p>
              <p className="mt-2 rounded-full bg-black/30 px-4 py-1.5 text- font-black tracking-widest backdrop-blur">
                {kategori.toUpperCase()}
              </p>
              <p className="mt-3 max-w-md wrap-break-word text-center text-xl font-black leading-tight">
                {event.judul}
              </p>
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-[#120826] to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-black/50 px-3.5 py-1.5 text-xs font-black text-amber-300 ring-1 ring-white/20 backdrop-blur">
              {kategori}
            </span>
            <span
              className={`rounded-full px-3.5 py-1.5 text-xs font-black backdrop-blur ${
                habis ? "bg-red-500" : "bg-emerald-500"
              }`}
            >
              {habis ? "❌ HABIS" : `✅ ${sisa} TERSISA`}
            </span>
          </div>
        </div>

        <div className="relative mt-5 overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-8">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <h1 className="wrap-break-word text-3xl font-black leading-tight sm:text-4xl">
              {event.judul}
            </h1>
            <p className="mt-2 wrap-break-word text-sm text-white/60">
              📍 {event.lokasi || "-"} • 📅 {event.tanggal || "-"}
            </p>
            <p className="mt-4 whitespace-pre-line wrap-break-word text-base leading-relaxed text-white/70">
              {event.deskripsi || "Belum ada deskripsi untuk event ini."}
            </p>

            <div className="mt-6 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black">
                <span className="text-white/60">
                  🔥 TERISI {terisi} / {kuota} • {persenTerisi}%
                </span>
                <span className="text-amber-300">{sisa} SISA</span>
              </div>
              <div
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10"
                role="progressbar"
                aria-valuenow={persenTerisi}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Kuota terisi ${persenTerisi} persen`}
              >
                <div
                  className="h-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 transition-all"
                  style={{ width: `${persenTerisi}%` }}
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-2xl bg-linear-to-br from-amber-500/20 to-orange-500/10 p-3 text-center ring-1 ring-amber-400/25 sm:p-4">
                <p className="wrap-break-word text-base font-black sm:text-xl">
                  {harga === 0 ? "GRATIS" : rupiah(harga)}
                </p>
                <p className="mt-0.5 text- font-black tracking-widest text-white/40">
                  HARGA
                </p>
              </div>
              <div className="min-w-0 rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10 sm:p-4">
                <p className="text-base font-black sm:text-xl">{terisi}</p>
                <p className="mt-0.5 text- font-black tracking-widest text-white/40">
                  TERPESAN
                </p>
              </div>
              <div className="min-w-0 rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10 sm:p-4">
                <p
                  className={`text-base font-black sm:text-xl ${
                    habis ? "text-red-400" : "text-emerald-300"
                  }`}
                >
                  {sisa}
                </p>
                <p className="mt-0.5 text- font-black tracking-widest text-white/40">
                  SISA KUOTA
                </p>
              </div>
            </div>

            {habis ? (
              <span
                aria-disabled="true"
                className="mt-6 block cursor-not-allowed rounded-full bg-white/10 py-4 text-center text-base font-black text-white/40"
              >
                ❌ Tiket Habis
              </span>
            ) : (
              <Link
                href={`/pesan?event=${event.id}`}
                className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-4 text-center text-base font-black shadow-lg shadow-[0_18px_40px_-10px_rgba(249,115,22,0.7)] transition hover:scale-[1.01]"
              >
                🎟 Pesan Tiket →
              </Link>
            )}

            <div className="mt-3 flex gap-2">
              <Link
                href="/event"
                className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-white/20 bg-white/10 py-3 text-center text-sm font-black transition hover:bg-white/20 hover:text-white"
              >
                ← Semua Event
              </Link>
              <Link
                href="/pesanan"
                className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-white/20 bg-white/10 py-3 text-center text-sm font-black transition hover:bg-white/20 hover:text-white"
              >
                📋 Pesanan Saya
              </Link>
            </div>
          </div>
        </div>

        {terkait.length > 0 && (
          <div className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text- font-black tracking-widest text-white ring-1 ring-white/20 backdrop-blur">
                  🎪 EVENT TERKAIT
                </span>
                <h2 className="mt-3 text-2xl font-black">
                  Mungkin Kamu Juga Suka
                </h2>
              </div>
              <Link
                href="/event"
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black transition hover:bg-white/20 hover:text-white"
              >
                Semua →
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {terkait.map((e) => (
                <KartuEvent key={e.id} event={e} />
              ))}
            </div>
          </div>
        )}
        <div className="h-10" />
      </div>
    </div>
  );
}