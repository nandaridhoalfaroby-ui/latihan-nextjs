// components/Halaman.tsx
import Link from "next/link";
import { alamatKatalog, type Saringan } from "@/data/saring";

function daftarNomor(hal: number, jumlah: number): (number | "…")[] {
  if (jumlah <= 7) {
    return Array.from({ length: jumlah }, (_, i) => i + 1);
  }

  const nomor = new Set<number>([1, jumlah, hal - 1, hal, hal + 1]);
  const urut = [...nomor]
    .filter((n) => n >= 1 && n <= jumlah)
    .sort((a, b) => a - b);

  const hasil: (number | "…")[] = [];
  for (const n of urut) {
    const sebelum = hasil[hasil.length - 1];
    if (typeof sebelum === "number" && n - sebelum > 1) hasil.push("…");
    hasil.push(n);
  }
  return hasil;
}

export default function Halaman({
  s,
  hal,
  jumlah,
}: {
  s: Saringan;
  hal: number;
  jumlah: number;
}) {
  const total = Math.floor(Number(jumlah) || 0);
  if (total <= 1) return null;

  const aktif = Math.min(total, Math.max(1, Math.floor(Number(hal) || 1)));
  const nomor = daftarNomor(aktif, total);

  const tombolPanah =
    "flex min-h-11 items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-black transition sm:px-4";
  const panahMati = `${tombolPanah} cursor-not-allowed text-white/30`;

  return (
    <nav aria-label="Halaman katalog" className="mt-8 flex flex-col items-center gap-3">
      <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded- border border-white/10 bg-[#1E103A]/90 p-1.5 shadow-xl backdrop-blur sm:rounded-full">
        {aktif > 1 ? (
          <Link
            href={alamatKatalog(s, aktif - 1)}
            rel="prev"
            aria-label="Halaman sebelumnya"
            className={`${tombolPanah} border border-white/15 bg-white/10 text-white hover:-translate-y-0.5 hover:bg-white hover:text-zinc-900`}
          >
            <span
              className="grid h-5 w-5 place-items-center rounded-full bg-zinc-900 text- text-[#FFC837]"
              aria-hidden="true"
            >
              ←
            </span>
            <span className="hidden sm:inline">Sebelumnya</span>
          </Link>
        ) : (
          <span aria-disabled="true" className={panahMati}>
            <span
              className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text- text-white/40"
              aria-hidden="true"
            >
              ←
            </span>
            <span className="hidden sm:inline">Sebelumnya</span>
          </span>
        )}

        <span className="hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />

        <div className="flex items-center gap-1">
          {nomor.map((n, i) =>
            n === "…" ? (
              <span
                key={`titik-${i}`}
                aria-hidden="true"
                className="grid h-11 w-6 place-items-center text-sm font-black text-white/30"
              >
                …
              </span>
            ) : (
              <Link
                key={n}
                href={alamatKatalog(s, n)}
                aria-label={`Halaman ${n}`}
                aria-current={n === aktif ? "page" : undefined}
                className={
                  n === aktif
                    ? "grid h-11 w-11 scale-105 place-items-center rounded-full border-2 border-amber-300 bg-linear-to-br from-[#FFC837] to-[#FFB020] text-sm font-black text-zinc-900 shadow-[0_4px_14px_rgba(255,180,0,0.45)]"
                    : "grid h-11 w-11 place-items-center rounded-full text-sm font-bold text-white/60 transition hover:scale-105 hover:bg-white/10 hover:text-white"
                }
              >
                {n}
              </Link>
            )
          )}
        </div>

        <span className="hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />

        {aktif < total ? (
          <Link
            href={alamatKatalog(s, aktif + 1)}
            rel="next"
            aria-label="Halaman berikutnya"
            className={`${tombolPanah} bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 text-white shadow-md hover:-translate-y-0.5 hover:brightness-110`}
          >
            <span className="hidden sm:inline">Berikutnya</span>
            <span
              className="grid h-5 w-5 place-items-center rounded-full bg-black/30 text- text-white"
              aria-hidden="true"
            >
              →
            </span>
          </Link>
        ) : (
          <span aria-disabled="true" className={panahMati}>
            <span className="hidden sm:inline">Berikutnya</span>
            <span
              className="grid h-5 w-5 place-items-center rounded-full bg-white/10 text- text-white/40"
              aria-hidden="true"
            >
              →
            </span>
          </span>
        )}
      </div>

      <p className="text- font-black tracking-wider text-white/40">
        HALAMAN <span className="text-amber-300">{aktif}</span> DARI{" "}
        <span className="text-amber-300">{total}</span>
      </p>
    </nav>
  );
}