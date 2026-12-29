"use client";

// components/TombolHapus.tsx
import { useFormStatus } from "react-dom";

function Tombol({
  judul,
  kecil,
}: {
  judul: string;
  kecil: boolean;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={`Hapus event ${judul}`}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-red-500/15 font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:cursor-wait disabled:opacity-60 ${
        kecil ? "px-3.5 py-2 text-xs" : "px-4 py-2.5 text-sm"
      }`}
    >
      {pending ? "⏳ Menghapus…" : "🗑 Hapus"}
    </button>
  );
}

export default function TombolHapus({
  id,
  judul,
  hapusEvent,
  kecil = false,
}: {
  id: number;
  judul: string;
  hapusEvent: (form: FormData) => Promise<void>;
  kecil?: boolean;
}) {
  const judulAman = (judul || "event ini").slice(0, 120);

  return (
    <form
      action={hapusEvent}
      onSubmit={(e) => {
        const yakin = window.confirm(
          `Hapus "${judulAman}"?\n\nTindakan ini tidak bisa dibatalkan.`
        );
        if (!yakin) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Tombol judul={judulAman} kecil={kecil} />
    </form>
  );
}