"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ambilEvents } from "@/data/ambil";
import { rupiah, type Event } from "@/data/events";

function warnaKategori(kategori: string) {
  if (kategori === "Workshop") return "bg-orange-500 text-white shadow-orange-500/40";
  if (kategori === "Musik") return "bg-pink-500 text-white shadow-pink-500/40";
  if (kategori === "Olahraga") return "bg-emerald-500 text-white shadow-emerald-500/40";
  if (kategori === "Bazar") return "bg-amber-400 text-[#120826] shadow-amber-500/40";
  if (kategori === "Lomba") return "bg-yellow-400 text-[#120826] shadow-yellow-500/40";
  return "bg-violet-500 text-white shadow-violet-500/40";
}

function sisaTiket(e: Event) {
  return Math.max(0, (e.kuota ?? 0) - (e.terisi ?? 0));
}

// Baca satu key dengan aman. Key rusak tidak menjatuhkan key lain.
function bacaIds(kunci: string): number[] {
  try {
    const isi = JSON.parse(localStorage.getItem(kunci) || "[]");
    if (!Array.isArray(isi)) return [];
    return isi
      .map((x) =>
        Number(
          x !== null && typeof x === "object" ? x.id ?? x.eventId : x
        )
      )
      .filter((n) => Number.isInteger(n) && n > 0);
  } catch {
    return [];
  }
}

function bacaSemuaFavorit(): number[] {
  return [...new Set([...bacaIds("favorit-eventku"), ...bacaIds("favorit")])];
}

function simpanFavorit(ids: number[]) {
  try {
    localStorage.setItem("favorit-eventku", JSON.stringify(ids));
    // Key lama tetap ditulis selama masih ada komponen yang membacanya.
    localStorage.setItem("favorit", JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event("favorit-berubah"));
}

export default function FavoritPage() {
  const [semua, setSemua] = useState<Event[]>([]);
  const [favoritIds, setFavoritIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [galat, setGalat] = useState("");

  const muat = useCallback(async () => {
    setLoading(true);
    setGalat("");
    setFavoritIds(bacaSemuaFavorit());

    try {
      const data = await ambilEvents();
      setSemua(Array.isArray(data) ? data : []);
    } catch {
      setSemua([]);
      setGalat("Gagal memuat event dari database. Cek koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  // Sinkron kalau favorit diubah dari tab atau halaman lain.
  useEffect(() => {
    const sinkron = () => setFavoritIds(bacaSemuaFavorit());
    window.addEventListener("storage", sinkron);
    window.addEventListener("favorit-berubah", sinkron);
    return () => {
      window.removeEventListener("storage", sinkron);
      window.removeEventListener("favorit-berubah", sinkron);
    };
  }, []);

  function hapusFavorit(id: number) {
    const sisa = favoritIds.filter((x) => x !== id);
    setFavoritIds(sisa);
    simpanFavorit(sisa);
  }

  // Urutan mengikuti urutan ditandai, bukan urutan katalog.
  const favorit = favoritIds
    .map((id) => semua.find((e) => e.id === id))
    .filter((e): e is Event => Boolean(e));

  // Favorit yang event-nya sudah tidak ada di database.
  const yatim = galat ? 0 : favoritIds.length - favorit.length;

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse rounded- border border-white/10 bg-white/5 p-5 backdrop-blur"
            >
              <div className="h-48 rounded-2xl bg-white/10" />
              <div className="mt-4 h-5 w-3/4 rounded-full bg-white/10" />
              <div className="mt-2 h-4 w-1/2 rounded-full bg-white/10" />
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm font-black tracking-widest text-white/50">
          MEMUAT FAVORIT...
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">
      <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-7 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur md:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-pink-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-rose-500/25 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-72 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute right-8 top-6 hidden rotate-12 rounded-full bg-white/10 px-3 py-1.5 text- font-black tracking-widest text-white shadow-lg ring-1 ring-white/20 backdrop-blur md:block">
          ❤ {favorit.length} DISUKAI
        </div>

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-400/30 bg-pink-500/15 px-4 py-2 text- font-black tracking-[0.16em] text-pink-300 backdrop-blur">
            ❤ FAVORIT SAYA
          </span>
          <h1 className="mt-4 text-4xl font-black leading-[0.95] tracking-tight text-white md:text-6xl">
            Event yang Kamu
            <br />
            <span className="bg-linear-to-r from-pink-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
              Suka
            </span>{" "}
            Semua di Sini!
          </h1>
          <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-white/65 md:text-base">
            {favorit.length === 0
              ? "Belum ada favorit. Yuk tandai event yang kamu suka!"
              : `Kamu punya ${favorit.length} event favorit. Jangan sampai kehabisan tiket!`}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black text-white backdrop-blur">
              ❤ {favorit.length} Favorit
            </span>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-4 py-2 text-xs font-black text-emerald-300 backdrop-blur">
              🆓 {favorit.filter((e) => e.harga === 0).length} Gratis
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-black text-white backdrop-blur">
              🎟 {favorit.filter((e) => sisaTiket(e) > 0).length} Masih Tersedia
            </span>
          </div>
        </div>
      </div>

      {galat && (
        <div className="mt-6 rounded-2xl border border-red-400/40 bg-red-500/15 p-5 text-center">
          <p className="text-sm font-bold text-red-200">⚠ {galat}</p>
          <button
            type="button"
            onClick={muat}
            className="mt-3 min-h-11 rounded-full bg-red-500 px-6 py-2.5 text-sm font-black text-white transition hover:scale-[1.03]"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {yatim > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
          <p className="text-sm font-bold text-amber-200">
            {yatim} favorit menunjuk event yang sudah tidak ada di database.
          </p>
          <button
            type="button"
            onClick={() => {
              const bersih = favorit.map((e) => e.id);
              setFavoritIds(bersih);
              simpanFavorit(bersih);
            }}
            className="min-h-11 rounded-full bg-amber-400 px-5 py-2 text-xs font-black text-[#120826] transition hover:scale-[1.03]"
          >
            Bersihkan
          </button>
        </div>
      )}

      {!galat && favorit.length === 0 ? (
        <div className="mt-10 rounded- border border-dashed border-white/20 bg-white/5 p-10 text-center backdrop-blur">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-linear-to-br from-pink-500 to-rose-500 text-3xl shadow-lg shadow-pink-500/30">
            💔
          </div>
          <p className="mt-3 text-xl font-black text-white">Belum ada favorit</p>
          <p className="mt-1 text-sm text-white/60">
            Buka katalog, klik tombol hati di kartu event, nanti muncul di sini.
          </p>
          <Link
            href="/event"
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-pink-500 via-rose-500 to-orange-400 px-7 py-3.5 text-sm font-black text-white shadow-[0_15px_30px_-10px_rgba(236,72,153,0.6)] transition hover:scale-[1.03]"
          >
            Cari Event →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorit.map((e) => {
            const sisa = sisaTiket(e);
            const kategori = e.kategori || "Event";
            return (
              <div
                key={e.id}
                className="group flex flex-col overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur transition hover:-translate-y-1.5 hover:border-pink-400/40 hover:shadow-[0_25px_50px_-15px_rgba(236,72,153,0.4)]"
              >
                <div className="relative h-48 w-full overflow-hidden">
                  {e.gambar ? (
                    <Image
                      src={e.gambar}
                      alt={e.judul ?? "Event"}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-pink-600 via-rose-500 to-orange-400 text-6xl">
                      ❤
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-black/60 to-transparent" />
                  <span
                    className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text- font-black tracking-widest shadow-lg ${warnaKategori(kategori)}`}
                  >
                    {kategori.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => hapusFavorit(e.id)}
                    aria-label={`Hapus ${e.judul ?? "event"} dari favorit`}
                    className="absolute right-4 top-4 min-h-11 rounded-full bg-black/50 px-3 py-1.5 text-xs font-black text-white backdrop-blur transition hover:bg-red-500 hover:text-white"
                  >
                    ♥ Hapus
                  </button>
                  <span className="absolute bottom-3 left-4 rounded-full bg-[#120826]/85 px-3 py-1 text-xs font-black text-white shadow ring-1 ring-white/20 backdrop-blur">
                    {e.harga === 0 ? "GRATIS 🎉" : rupiah(e.harga)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="wrap-break-word text-lg font-black leading-tight text-white transition group-hover:text-pink-300">
                    {e.judul}
                  </h3>
                  <p className="mt-1.5 wrap-break-word text-sm font-medium text-white/55">
                    📍 {e.lokasi} • 📅 {e.tanggal}
                  </p>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-white/65">
                    {e.deskripsi}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-white/15 pt-4">
                    <span className="text- font-black tracking-widest text-white/50">
                      {sisa === 0 ? "🔴 HABIS" : `🟢 SISA ${sisa}`}
                    </span>
                    <Link
                      href={`/event/${e.id}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-black text-white shadow ring-1 ring-white/20 transition hover:scale-[1.03] hover:bg-pink-500 hover:text-white"
                    >
                      Lihat Detail →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="relative mt-12 flex flex-col items-start justify-between gap-4 overflow-hidden rounded- bg-linear-to-r from-pink-600 via-rose-500 to-orange-500 p-7 shadow-[0_30px_60px_-20px_rgba(236,72,153,0.6)] md:flex-row md:items-center md:p-8">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
        <div className="relative">
          <span className="rounded-full bg-black/25 px-3 py-1 text- font-black tracking-widest text-white backdrop-blur">
            ⏰ JANGAN DITUNDA
          </span>
          <p className="mt-2 text-2xl font-black text-white">
            Suka semua event ini? 🎟
          </p>
          <p className="text-sm text-white/85">Pesan sekarang sebelum kehabisan!</p>
        </div>
        <Link
          href="/event"
          className="relative inline-flex min-h-12 shrink-0 items-center rounded-full bg-[#120826]/85 px-7 py-3.5 text-sm font-black text-white shadow-xl ring-1 ring-white/25 backdrop-blur transition hover:scale-105"
        >
          Cari Event Lain →
        </Link>
      </div>
    </main>
  );
}