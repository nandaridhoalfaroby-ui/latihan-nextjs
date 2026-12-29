"use client";

// components/KartuEvent.tsx
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { rupiah, sisaTiket, persenTerisi, type Event } from "@/data/events";

const KUNCI = "eventku-favorit";
const KUNCI_LAMA = ["favorit-eventku", "favorit"];

function bacaFavorit(): number[] {
  try {
    const gabung: unknown[] = [];
    for (const kunci of [KUNCI, ...KUNCI_LAMA]) {
      const isi = JSON.parse(localStorage.getItem(kunci) || "[]");
      if (Array.isArray(isi)) gabung.push(...isi);
    }
    const bersih = [
      ...new Set(
        gabung.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      ),
    ];
    localStorage.setItem(KUNCI, JSON.stringify(bersih));
    for (const kunci of KUNCI_LAMA) localStorage.removeItem(kunci);
    return bersih;
  } catch {
    return [];
  }
}

function styleKategori(kategori: string) {
  const k = kategori.toLowerCase();
  if (k.includes("workshop"))
    return {
      badge:
        "bg-linear-to-r from-orange-500 to-amber-500 text-white shadow-orange-500/40",
      emoji: "💻",
      gradasi: "from-orange-600 via-amber-500 to-yellow-400",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(249,115,22,0.55)]",
      border: "hover:border-orange-400/50",
      text: "group-hover:text-orange-300",
    };
  if (k.includes("musik"))
    return {
      badge:
        "bg-linear-to-r from-pink-500 to-rose-500 text-white shadow-pink-500/40",
      emoji: "🎵",
      gradasi: "from-pink-600 via-rose-500 to-fuchsia-500",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(236,72,153,0.55)]",
      border: "hover:border-pink-400/50",
      text: "group-hover:text-pink-300",
    };
  if (k.includes("olahraga"))
    return {
      badge:
        "bg-linear-to-r from-emerald-500 to-teal-500 text-white shadow-emerald-500/40",
      emoji: "⚽",
      gradasi: "from-emerald-600 via-teal-500 to-cyan-500",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(16,185,129,0.55)]",
      border: "hover:border-emerald-400/50",
      text: "group-hover:text-emerald-300",
    };
  if (k.includes("bazar"))
    return {
      badge:
        "bg-linear-to-r from-amber-500 to-yellow-500 text-zinc-900 shadow-amber-500/40",
      emoji: "🛍",
      gradasi: "from-amber-500 via-yellow-400 to-orange-400",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(245,158,11,0.55)]",
      border: "hover:border-amber-400/50",
      text: "group-hover:text-amber-300",
    };
  if (k.includes("lomba"))
    return {
      badge:
        "bg-linear-to-r from-yellow-400 to-amber-400 text-zinc-900 shadow-yellow-400/40",
      emoji: "🏆",
      gradasi: "from-yellow-500 via-amber-400 to-orange-500",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(250,204,21,0.55)]",
      border: "hover:border-yellow-400/50",
      text: "group-hover:text-yellow-300",
    };
  if (k.includes("seminar"))
    return {
      badge:
        "bg-linear-to-r from-sky-500 to-indigo-500 text-white shadow-sky-500/40",
      emoji: "🎤",
      gradasi: "from-sky-600 via-indigo-500 to-violet-500",
      glow: "hover:shadow-[0_30px_60px_-15px_rgba(56,189,248,0.55)]",
      border: "hover:border-sky-400/50",
      text: "group-hover:text-sky-300",
    };
  return {
    badge:
      "bg-linear-to-r from-violet-500 to-purple-500 text-white shadow-violet-500/40",
    emoji: "🎉",
    gradasi: "from-violet-600 via-purple-500 to-pink-500",
    glow: "hover:shadow-[0_30px_60px_-15px_rgba(139,92,246,0.55)]",
    border: "hover:border-violet-400/50",
    text: "group-hover:text-violet-300",
  };
}

function tanggalPendek(teks: string): string {
  const t = String(teks ?? "").slice(0, 10);
  const d = new Date(`${t}T00:00:00`);
  if (Number.isNaN(d.getTime())) return t || "-";
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export default function KartuEvent({ event }: { event: Event }) {
  const id = Number(event.id);
  const judul = event.judul ?? "";
  const kategori = event.kategori ?? "Event";
  const s = styleKategori(kategori);

  const terisi = Math.max(0, Number(event.terisi) || 0);
  const sisa = sisaTiket(event);
  const persen = persenTerisi(event);
  const habis = sisa === 0;
  const harga = Math.max(0, Number(event.harga) || 0);

  const [suka, setSuka] = useState(false);
  const [gambarGagal, setGambarGagal] = useState(false);

  useEffect(() => {
    const perbarui = () => setSuka(bacaFavorit().includes(id));
    perbarui();
    window.addEventListener("storage", perbarui);
    window.addEventListener("favorit-berubah", perbarui);
    return () => {
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("favorit-berubah", perbarui);
    };
  }, [id]);

  function toggleFavorit() {
    const fav = bacaFavorit();
    const baru = fav.includes(id)
      ? fav.filter((x) => x !== id)
      : [...fav, id];
    setSuka(baru.includes(id));
    try {
      localStorage.setItem(KUNCI, JSON.stringify(baru));
    } catch {
      // Penyimpanan diblokir, tampilan tetap berubah.
    }
    window.dispatchEvent(new Event("favorit-berubah"));
  }

  const gambar =
    typeof event.gambar === "string" && /^https?:\/\//.test(event.gambar)
      ? event.gambar
      : null;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1E103A]/90 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur transition duration-500 hover:-translate-y-2 ${s.glow} ${s.border}`}
    >
      <Link
        href={`/event/${id}`}
        aria-label={`Lihat detail ${judul}`}
        className="absolute inset-0 z-0"
      />

      <div
        className={`pointer-events-none relative h-48 w-full overflow-hidden bg-linear-to-br ${s.gradasi}`}
      >
        {gambar && !gambarGagal ? (
          <Image
            src={gambar}
            alt={judul}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onError={() => setGambarGagal(true)}
            className="object-cover transition duration-700 group-hover:scale-110 group-hover:rotate-1"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center text-7xl drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] transition duration-500 group-hover:scale-125 group-hover:-rotate-6"
            aria-hidden="true"
          >
            {s.emoji}
          </div>
        )}

        <div className="absolute inset-0 bg-linear-to-t from-[#120826]/95 via-[#120826]/20 to-transparent" />
        <div
          aria-hidden="true"
          className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/25 to-transparent transition duration-1000 group-hover:translate-x-full"
        />

        <span
          className={`absolute left-4 top-4 max-w-[calc(100%-5.5rem)] truncate rounded-full px-3.5 py-1.5 text- font-black tracking-wide shadow-lg backdrop-blur ${s.badge}`}
        >
          {s.emoji} {kategori.toUpperCase()}
        </span>

        <div className="absolute bottom-14 left-4 right-4">
          <div className="flex items-center justify-between gap-2 text- font-bold text-white/90">
            <span className="truncate">🔥 {persen}% tiket habis</span>
            <span className="shrink-0 whitespace-nowrap">
              {habis ? "HABIS" : `${sisa} tersisa`}
            </span>
          </div>
          <div
            className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/25"
            role="progressbar"
            aria-valuenow={persen}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${persen}% tiket habis`}
          >
            <div
              className="h-full rounded-full bg-linear-to-r from-amber-300 to-pink-400"
              style={{ width: `${persen}%` }}
            />
          </div>
        </div>

        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
          <span className="min-w-0 truncate rounded-full bg-black/50 px-3 py-1.5 text- font-black text-white ring-1 ring-white/20 backdrop-blur">
            📅 {tanggalPendek(String(event.tanggal ?? ""))}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text- font-black shadow-lg ${
              harga === 0
                ? "bg-linear-to-r from-emerald-400 to-teal-400 text-white"
                : "bg-linear-to-r from-amber-400 to-orange-500 text-zinc-900"
            }`}
          >
            {harga === 0 ? "🆓 GRATIS" : rupiah(harga)}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleFavorit}
        aria-pressed={suka}
        aria-label={
          suka ? `Hapus ${judul} dari favorit` : `Tambah ${judul} ke favorit`
        }
        className={`absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full text-lg shadow-lg backdrop-blur transition hover:scale-110 active:scale-90 ${
          suka
            ? "bg-linear-to-br from-pink-500 to-rose-600 text-white ring-2 ring-white/30"
            : "bg-black/40 text-white ring-1 ring-white/30 hover:bg-pink-500"
        }`}
      >
        <span aria-hidden="true">{suka ? "❤" : "♡"}</span>
      </button>

      <div className="pointer-events-none relative flex flex-1 flex-col p-5">
        <h3
          className={`wrap-break-word text-lg font-black leading-tight text-white transition ${s.text}`}
        >
          {judul}
        </h3>

        <p className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="max-w-full truncate rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text- font-bold text-white/80">
            📍 {event.lokasi || "-"}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text- font-bold ${
              habis
                ? "border-red-500/30 bg-red-500/15 text-red-300"
                : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
            }`}
          >
            {habis ? "❌ Habis" : `🎟 ${sisa} sisa`}
          </span>
        </p>

        <p className="mt-2.5 line-clamp-2 flex-1 text-[13.5px] leading-relaxed text-white/60">
          {event.deskripsi || "Belum ada deskripsi untuk event ini."}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-white/15 pt-4">
          <span className="text-xs font-bold text-white/60">
            <span className="text-white">{terisi}</span> sudah pesan
          </span>
          <span className="flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 py-2.5 text-xs font-black text-white ring-1 ring-white/20 transition group-hover:bg-linear-to-r group-hover:from-amber-400 group-hover:to-pink-500">
            Lihat Detail
            <span
              className="transition group-hover:translate-x-1"
              aria-hidden="true"
            >
              →
            </span>
          </span>
        </div>
      </div>

      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-linear-to-r ${s.gradasi}`}
        aria-hidden="true"
      />
    </article>
  );
}