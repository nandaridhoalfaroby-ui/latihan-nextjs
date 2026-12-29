"use client";

// app/pesanan/page.tsx
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { rupiah } from "@/data/events";
import { batalkanPesanan } from "@/app/actions";

type PesananLokal = {
  nomor: string;
  event_id: number;
  judul: string;
  nama: string;
  email: string;
  jumlah: number;
  total: number;
  dibuat: string;
};

const KUNCI = "pesanan-eventku";

function bacaLokal(): PesananLokal[] {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI) || "[]");
    if (!Array.isArray(isi)) return [];
    return isi
      .filter((p) => p && typeof p === "object")
      .map((p) => ({
        nomor: String(p.nomor ?? ""),
        event_id: Number(p.event_id) || 0,
        judul: String(p.judul ?? p.events?.judul ?? ""),
        nama: String(p.nama ?? ""),
        email: String(p.email ?? ""),
        jumlah: Math.max(0, Number(p.jumlah) || 0),
        total: Math.max(0, Number(p.total) || 0),
        dibuat: String(p.dibuat ?? p.created_at ?? ""),
      }))
      .filter((p) => p.nomor && p.event_id > 0)
      .sort(
        (a, b) =>
          (new Date(b.dibuat).getTime() || 0) -
          (new Date(a.dibuat).getTime() || 0)
      );
  } catch {
    return [];
  }
}

export default function PesananPage() {
  const [pesanan, setPesanan] = useState<PesananLokal[]>([]);
  const [loading, setLoading] = useState(true);

  const muat = useCallback(() => {
    setPesanan(bacaLokal());
    setLoading(false);
  }, []);

  useEffect(() => {
    muat();
    window.addEventListener("pesanan-berubah", muat);
    window.addEventListener("storage", muat);
    return () => {
      window.removeEventListener("pesanan-berubah", muat);
      window.removeEventListener("storage", muat);
    };
  }, [muat]);

  const totalTiket = pesanan.reduce((a, p) => a + p.jumlah, 0);
  const totalBayar = pesanan.reduce((a, p) => a + p.total, 0);

  function hapusLokal(nomor: string) {
    try {
      const sisa = bacaLokal().filter((p) => p.nomor !== nomor);
      localStorage.setItem(KUNCI, JSON.stringify(sisa));
      setPesanan(sisa);
    } catch {}
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden text-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl"
          />
          <div className="relative">
            <span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text- font-black tracking-widest text-white ring-1 ring-white/20 backdrop-blur">
              ✦ PESANAN SAYA
            </span>
            <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
              Daftar Pesanan,{" "}
              <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-400 bg-clip-text text-transparent">
                Aman Tersimpan.
              </span>
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Pesanan yang dibuat dari perangkat ini. Simpan nomor pesanannya
              buat bukti pas hari H.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-black ring-1 ring-white/10">
                🧾 {pesanan.length} Pesanan
              </span>
              <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-black ring-1 ring-white/10">
                🎟 {totalTiket} Tiket Terpesan
              </span>
              <span className="rounded-full bg-linear-to-r from-amber-400/20 to-pink-500/20 px-4 py-1.5 text-xs font-black text-amber-300 ring-1 ring-amber-400/30">
                💰 Total {rupiah(totalBayar)}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4" aria-busy="true">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="animate-pulse rounded- border border-white/10 bg-white/5 p-5"
              >
                <div className="h-5 w-1/3 rounded-full bg-white/10" />
                <div className="mt-3 h-4 w-1/2 rounded-full bg-white/10" />
              </div>
            ))}
          </div>
        ) : pesanan.length === 0 ? (
          <div className="mt-6 rounded- border border-dashed border-white/20 bg-[#1E103A]/90 p-10 text-center shadow-xl">
            <div
              aria-hidden="true"
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-4xl shadow-lg"
            >
              🧾
            </div>
            <p className="mt-4 text-xl font-black">Belum ada pesanan</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
              Yuk pesan event pertama kamu. Pesanannya muncul di sini.
            </p>
            <Link
              href="/event"
              className="mt-5 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3 text-sm font-black shadow-lg transition hover:scale-[1.03]"
            >
              🎪 Cari Event →
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {pesanan.map((p) => {
              const d = new Date(p.dibuat);
              const tglTampil = Number.isNaN(d.getTime())
                ? ""
                : d.toLocaleString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

              return (
                <article
                  key={p.nomor}
                  className="group relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-5 shadow-lg transition hover:-translate-y-0.5 hover:border-white/20"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-pink-500/15 blur-2xl"
                  />
                  <div className="relative flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-black/40 px-3 py-1 text- font-black text-amber-300 ring-1 ring-white/15">
                          🧾 {p.nomor}
                        </span>
                        {tglTampil && (
                          <span className="rounded-full bg-white/10 px-3 py-1 text- font-bold text-white/60 ring-1 ring-white/10">
                            🕒 {tglTampil}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2.5 wrap-break-word text-lg font-black leading-tight">
                        {p.judul || "Event"}
                      </h2>
                      <p className="mt-1 wrap-break-word text-sm text-white/60">
                        👤 {p.nama} • 📧 {p.email}
                      </p>
                      <p className="mt-1 text-xs text-white/40">
                        🎟 {p.jumlah} tiket
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-black text-amber-300">
                        {rupiah(p.total)}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-white/40">
                        {p.jumlah} x tiket
                      </p>
                    </div>
                  </div>

                  <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                    <Link
                      href={`/event/${p.event_id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black transition hover:bg-white/15"
                    >
                      👁 Lihat Event
                    </Link>
                    <Link
                      href={`/pesan?event=${p.event_id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black transition hover:bg-white/15"
                    >
                      ➕ Pesan Lagi
                    </Link>

                    <form
                      action={batalkanPesanan}
                      className="ml-auto"
                      onSubmit={(e) => {
                        if (
                          !window.confirm(
                            `Batalkan pesanan ${p.nomor}? Tiketnya dilepas lagi.`
                          )
                        ) {
                          e.preventDefault();
                          return;
                        }
                        hapusLokal(p.nomor);
                      }}
                    >
                      <input type="hidden" name="nomor" value={p.nomor} />
                      <input type="hidden" name="email" value={p.email} />
                      <button
                        type="submit"
                        className="min-h-11 rounded-full bg-red-500/15 px-4 py-2 text-xs font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white"
                      >
                        🗑 Batalkan
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="h-10" />
      </div>
    </div>
  );
}