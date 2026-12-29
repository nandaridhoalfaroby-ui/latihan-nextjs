// components/EventTerkait.tsx
import Link from "next/link";
import { ambilEventTerkait } from "@/data/ambil";
import type { Event } from "@/data/events";
import KartuEvent from "@/components/KartuEvent";

export default async function EventTerkait({
  id,
  kategori,
}: {
  id: number;
  kategori: string;
}) {
  if (!Number.isInteger(id) || id <= 0 || !kategori) return null;

  const terkait: Event[] = await ambilEventTerkait(id, kategori).catch((e) => {
    console.error("EventTerkait gagal:", e);
    return [];
  });

  const daftar = (Array.isArray(terkait) ? terkait : [])
    .filter((e) => Number(e.id) !== id)
    .slice(0, 3);

  if (daftar.length === 0) return null;

  return (
    <section className="mt-8" aria-labelledby="judul-terkait">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text- font-black tracking-widest text-white ring-1 ring-white/20 backdrop-blur">
            🎪 EVENT TERKAIT
          </span>
          <h2 id="judul-terkait" className="mt-3 text-2xl font-black text-white">
            Mungkin Kamu Juga Suka
          </h2>
        </div>
        <Link
          href="/event"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-white hover:text-zinc-900"
        >
          Semua →
        </Link>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {daftar.map((e) => (
          <KartuEvent key={e.id} event={e} />
        ))}
      </div>
    </section>
  );
}