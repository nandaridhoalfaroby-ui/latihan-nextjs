"use client";

// components/DaftarFavorit.tsx
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Event } from "@/data/events";
import { rupiah } from "@/data/events";

const KUNCI = "eventku-favorit";

function bacaFavorit(): number[] {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI) || "[]");
    if (!Array.isArray(isi)) return [];
    return [
      ...new Set(
        isi.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      ),
    ];
  } catch {
    return [];
  }
}

export default function DaftarFavorit({ semua }: { semua: Event[] }) {
  const [favorit, setFavorit] = useState<number[]>([]);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    setFavorit(bacaFavorit());
    setSiap(true);

    const h = () => setFavorit(bacaFavorit());
    window.addEventListener("storage", h);
    window.addEventListener("favorit-berubah", h);
    return () => {
      window.removeEventListener("storage", h);
      window.removeEventListener("favorit-berubah", h);
    };
  }, []);

  function simpan(baru: number[]) {
    setFavorit(baru);
    try {
      localStorage.setItem(KUNCI, JSON.stringify(baru));
    } catch {
      // Penyimpanan penuh atau diblokir, tampilan tetap berubah.
    }
    window.dispatchEvent(new Event("favorit-berubah"));
  }

  const hapusFavorit = (id: number) => simpan(favorit.filter((x) => x !== id));

  const kosongkan = () => {
    if (window.confirm("Kosongkan semua favorit?")) simpan([]);
  };

  if (!siap) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-36 animate-pulse rounded- border border-white/10 bg-white/5" />
        <div className="h-40 animate-pulse rounded- border border-white/10 bg-white/5" />
      </div>
    );
  }

  const perId = new Map(semua.map((e) => [Number(e.id), e]));
  const daftar = favorit
    .map((id) => perId.get(id))
    .filter((e): e is Event => !!e);
  const yatim = favorit.length - daftar.length;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex rounded-full bg-black/40 px-3.5 py-1 text- font-black tracking-widest text-amber-300 ring-1 ring-white/15">
              ❤ FAVORITKU
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
              Event yang{" "}
              <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                Lo Suka.
              </span>
            </h1>
            <p className="mt-1 text-sm text-white/60">
              {daftar.length} event tersimpan di favorit lo.
              {yatim > 0 && ` ${yatim} favorit lama sudah tidak ada event-nya.`}
            </p>
          </div>
          {favorit.length > 0 && (
            <button
              type="button"
              onClick={kosongkan}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-black transition hover:bg-white hover:text-zinc-900"
            >
              🗑 Kosongkan Semua
            </button>
          )}
        </div>
      </div>

      {daftar.length === 0 ? (
        <div className="rounded- border border-dashed border-white/20 bg-[#1E103A]/90 p-10 text-center shadow-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded- bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-4xl shadow-lg" aria-hidden="true">
            💔
          </div>
          <p className="mt-4 text-xl font-black">Belum ada favorit</p>
          <p className="mt-1 text-sm text-white/60">
            Tap ❤ di event mana aja, langsung kesimpen di sini.
          </p>
          <Link
            href="/event"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3 text-sm font-black shadow-lg transition hover:scale-[1.03]"
          >
            🎪 Cari Event →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {daftar.map((e) => {
            const kuota = Math.max(0, Number(e.kuota) || 0);
            const terisi = Math.max(0, Number(e.terisi) || 0);
            const sisa = Math.max(0, kuota - terisi);
            const habis = sisa === 0;
            const harga = Math.max(0, Number(e.harga) || 0);

            return (
              <article
                key={e.id}
                className="rounded- border border-white/10 bg-white/4 p-5 shadow-lg transition hover:-translate-y-0.5 hover:border-white/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="rounded-full bg-black/40 px-3 py-1 text- font-black text-amber-300 ring-1 ring-white/15">
                      {e.kategori || "Event"}
                    </span>
                    <p className="mt-2 wrap-break-word text-lg font-black leading-tight">
                      {e.judul}
                    </p>
                    <p className="mt-1 wrap-break-word text-xs text-white/50">
                      📍 {e.lokasi || "-"} • 📅 {String(e.tanggal ?? "").slice(0, 10) || "-"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => hapusFavorit(Number(e.id))}
                    aria-label={`Hapus ${e.judul} dari favorit`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/5 text-base transition hover:bg-red-500"
                  >
                    ❤
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between text-sm font-black">
                  <span className={habis ? "text-red-300" : "text-white/60"}>
                    {habis ? "HABIS" : `${sisa} kursi sisa`}
                  </span>
                  <span className="text-amber-300">
                    {harga === 0 ? "Gratis" : rupiah(harga)}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  <Link
                    href={`/event/${e.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black transition hover:bg-white hover:text-zinc-900"
                  >
                    👁 Lihat
                  </Link>
                  {habis ? (
                    <span
                      aria-disabled="true"
                      className="inline-flex min-h-11 cursor-not-allowed items-center rounded-full bg-white/10 px-4 py-2 text-xs font-black text-white/40"
                    >
                      ❌ Habis
                    </span>
                  ) : (
                    <Link
                      href={`/pesan?event=${e.id}`}
                      className="inline-flex min-h-11 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-4 py-2 text-xs font-black shadow transition hover:scale-[1.03]"
                    >
                      🎟 Pesan
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => hapusFavorit(Number(e.id))}
                    className="ml-auto inline-flex min-h-11 items-center rounded-full bg-red-500/15 px-4 py-2 text-xs font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white"
                  >
                    🗑 Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}