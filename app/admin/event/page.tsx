"use client";

// components/TombolHapus.tsx
import { useState } from "react";

type Props = {
  id: number;
  judul?: string;
  hapusEvent: (formData: FormData) => Promise<void>;
  kecil?: boolean;
};

export default function TombolHapus({
  id,
  judul,
  hapusEvent,
  kecil = false,
}: Props) {
  const [proses, setProses] = useState(false);
  const nama = judul?.trim() || "event ini";

  return (
    <form
      action={hapusEvent}
      onSubmit={(e) => {
        if (
          !window.confirm(
            `Hapus "${nama}"? Pesanan yang sudah masuk ikut terhapus dan tidak bisa dibatalkan.`
          )
        ) {
          e.preventDefault();
          return;
        }
        setProses(true);
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={proses}
        aria-label={`Hapus event ${nama}`}
        className={`inline-flex items-center justify-center rounded-full bg-red-500/15 font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${
          kecil
            ? "min-h-11 px-4 py-2 text-xs"
            : "min-h-12 px-6 py-3 text-sm"
        }`}
      >
        {proses ? "Menghapus..." : "🗑 Hapus"}
      </button>
    </form>
  );
}