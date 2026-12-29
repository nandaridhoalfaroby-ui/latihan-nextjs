"use client";

import { useCallback, useEffect, useState } from "react";

export default function SeedPage() {
  const [lagiSeed, setLagiSeed] = useState(false);
  const [pesan, setPesan] = useState("");
  const [jumlahEvent, setJumlahEvent] = useState<number | null>(null);
  const [galatMuat, setGalatMuat] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const teks = await res.text();
      const j = teks.trim().startsWith("<") ? null : JSON.parse(teks);
      const list = Array.isArray(j) ? j : j?.events ?? j?.data ?? null;

      if (!res.ok || !Array.isArray(list)) {
        throw new Error("Format data event gak dikenali");
      }

      setJumlahEvent(list.length);
      setGalatMuat("");
    } catch {
      setJumlahEvent(null);
      setGalatMuat("Gagal memuat jumlah event.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function isiDataContoh() {
    if (lagiSeed) return;

    const yakin = window.confirm(
      "Isi data event contoh ke Supabase? Jangan klik berulang kalau datanya sudah ada."
    );
    if (!yakin) return;

    setLagiSeed(true);
    setPesan("⏳ Lagi ngisi data ke Supabase...");

    try {
      const res = await fetch("/api/seed", { method: "POST" });
      const d = await res.json().catch(() => ({}));

      if (!res.ok) {
        setPesan(`❌ Gagal: ${d.error || "Server menolak permintaan."}`);
      } else {
        const jumlah = d.inserted ?? d.jumlah ?? "";
        setPesan(
          `✅ ${d.pesan || d.message || "Berhasil!"}${
            jumlah !== "" ? ` (${jumlah} event)` : ""
          }`
        );
        await load();
      }
    } catch {
      setPesan("❌ Gagal terhubung ke server. Cek koneksi dan coba lagi.");
    } finally {
      setLagiSeed(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 text-white">
      <div className="rounded- border border-white/10 bg-[#1E103A]/90 p-6 text-center shadow-xl sm:p-7">
        <p className="text-5xl">🌱</p>
        <h1 className="mt-2 text-2xl font-black">Isi Data Contoh</h1>
        <p className="mt-1 text-sm text-white/60">
          {jumlahEvent === null ? (
            galatMuat || "Lagi memuat jumlah event..."
          ) : (
            <>
              Sekarang ada <b className="text-amber-300">{jumlahEvent}</b> event
              di Supabase.
            </>
          )}
        </p>

        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-amber-200">
          ⚠ Halaman ini buat pengembangan. Di website publik, route
          <b> /api/seed </b>
          wajib dilindungi login admin atau dimatikan.
        </div>

        <button
          type="button"
          onClick={isiDataContoh}
          disabled={lagiSeed}
          className="mt-5 min-h-12 rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3.5 text-sm font-black shadow-lg transition hover:scale-[1.03] disabled:cursor-wait disabled:opacity-50"
        >
          {lagiSeed ? "⏳ Lagi Ngisi..." : "✨ Isi Event Contoh Sekarang"}
        </button>

        {pesan && (
          <p
            role="status"
            className="mx-auto mt-4 max-w-md overflow-wrap-anywhere rounded-2xl bg-black/30 p-3 text-left text-sm leading-relaxed text-white/70 ring-1 ring-white/10"
          >
            {pesan}
          </p>
        )}
      </div>
    </div>
  );
}