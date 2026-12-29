"use client";

// components/TombolHapus.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  id: number;
  judul?: string;
};

export default function TombolHapus({ id, judul }: Props) {
  const router = useRouter();
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");

  async function hapus() {
    const nama = judul ? `"${judul}"` : "event ini";
    if (
      !window.confirm(
        `Hapus ${nama}? Pesanan yang sudah masuk ikut terhapus dan tidak bisa dibatalkan.`
      )
    ) {
      return;
    }

    setProses(true);
    setGalat("");
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const isi = await res.json().catch(() => null);
        throw new Error(isi?.pesan || "Gagal menghapus event.");
      }
      router.refresh();
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal menghapus event.");
      setProses(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={hapus}
        disabled={proses}
        aria-label={judul ? `Hapus event ${judul}` : "Hapus event"}
        className="inline-flex min-h-11 items-center rounded-full bg-red-500/15 px-4 py-2 text-xs font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        {proses ? "Menghapus..." : "🗑 Hapus"}
      </button>
      {galat && (
        <span role="alert" className="text- font-bold text-red-300">
          {galat}
        </span>
      )}
    </span>
  );
}