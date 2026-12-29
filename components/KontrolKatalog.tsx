// components/KontrolKatalog.tsx
import Link from "next/link";
import { alamatKatalog, type Saringan } from "@/data/saring";

const chipWarna: Record<string, string> = {
  Semua: "from-amber-400 to-orange-500 text-white",
  Workshop: "from-orange-400 to-amber-400 text-white",
  Musik: "from-pink-400 to-rose-500 text-white",
  Olahraga: "from-emerald-400 to-teal-400 text-white",
  Bazar: "from-amber-500 to-yellow-400 text-zinc-900",
  Lomba: "from-yellow-400 to-amber-400 text-zinc-900",
  Seminar: "from-sky-400 to-indigo-500 text-white",
};

export default function KontrolKatalog({
  s,
  daftarKategori,
}: {
  s: Saringan;
  daftarKategori: string[];
}) {
  const kategoriAktif = s.kategori || "Semua";
  const adaFilter = Boolean(
    s.cari ||
      kategoriAktif !== "Semua" ||
      s.sisa ||
      s.max !== null ||
      s.urut !== "tanggal"
  );

  const chips = [
    "Semua",
    ...daftarKategori.filter((k) => k && k !== "Semua"),
  ];

  const inputCls =
    "min-h-12 rounded-full border border-white/15 bg-white/7 px-4 py-2.5 text-base font-bold text-white placeholder:font-medium placeholder:text-white/40 outline-none backdrop-blur transition focus:border-amber-400 focus:bg-white/10 focus:ring-2 focus:ring-amber-400/30";
  const labelCls = "text- font-black tracking-[0.14em] text-white/60";

  return (
    <form
      method="GET"
      action="/event"
      className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 shadow-[0_25px_50px_-15px_rgba(0,0,0,0.6)] backdrop-blur"
      style={{ colorScheme: "dark" }}
    >
      <div
        className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-amber-400 via-orange-500 to-pink-500"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange-500/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3 bg-linear-to-r from-amber-500/20 via-orange-500/15 to-pink-500/20 px-5 py-4">
        <span className="flex min-w-0 items-center gap-2.5 text-sm font-black text-white">
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-linear-to-br from-amber-400 to-pink-500 text-sm shadow"
            aria-hidden="true"
          >
            🔍
          </span>
          Cari &amp; Filter Event
          <span className="hidden rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text- font-black tracking-widest text-white/70 sm:block">
            {chips.length - 1} KATEGORI
          </span>
        </span>

        {adaFilter && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1.5 text- font-black text-emerald-300 ring-1 ring-emerald-400/40">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            FILTER AKTIF
          </span>
        )}
      </div>

      <div className="relative p-5">
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-56 flex-1 flex-col gap-1.5">
            <span className={labelCls}>🔍 CARI</span>
            <input
              name="cari"
              type="search"
              defaultValue={s.cari}
              placeholder="Cari judul / lokasi..."
              maxLength={80}
              autoComplete="off"
              className={`${inputCls} w-full`}
            />
          </label>

          <label className="flex min-w-40 flex-1 flex-col gap-1.5 sm:flex-none">
            <span className={labelCls}>🎪 KATEGORI</span>
            <select
              name="kategori"
              defaultValue={kategoriAktif}
              className={`${inputCls} w-full cursor-pointer [&>option]:text-zinc-900`}
            >
              {chips.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-44 flex-1 flex-col gap-1.5 sm:flex-none">
            <span className={labelCls}>↕ URUT</span>
            <select
              name="urut"
              defaultValue={s.urut}
              className={`${inputCls} w-full cursor-pointer [&>option]:text-zinc-900`}
            >
              <option value="tanggal">📅 Tanggal</option>
              <option value="harga">💰 Harga termurah</option>
              <option value="mahal">💎 Harga termahal</option>
              <option value="nama">🔤 Nama A-Z</option>
            </select>
          </label>

          <label className="flex min-w-36 flex-1 flex-col gap-1.5 sm:flex-none">
            <span className={labelCls}>💰 HARGA MAKS</span>
            <input
              name="max"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000}
              step={1000}
              defaultValue={s.max ?? ""}
              placeholder="Cth: 50000"
              className={`${inputCls} w-full sm:w-36`}
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className={labelCls}>🎟 SISA</span>
            <label
              className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black transition ${
                s.sisa
                  ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                  : "border-white/15 bg-white/7 text-white/70 hover:bg-white/10"
              }`}
            >
              <input
                type="checkbox"
                name="sisa"
                value="1"
                defaultChecked={s.sisa}
                className="h-5 w-5 shrink-0 accent-emerald-400"
              />
              Ada tiket
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="py-2 text- font-black tracking-wider text-white/40">
            CEPAT:
          </span>
          {chips.map((c) => {
            const aktif = kategoriAktif === c;
            return (
              <Link
                key={c}
                href={alamatKatalog({ ...s, kategori: c }, 1)}
                aria-current={aktif ? "true" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-xs font-black transition hover:-translate-y-0.5 ${
                  aktif
                    ? `bg-linear-to-r ${chipWarna[c] ?? chipWarna.Semua} shadow-lg`
                    : "border border-white/15 bg-white/6 text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                {c}
              </Link>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-dashed border-white/15 pt-4">
          <button
            type="submit"
            className="group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-6 py-3 text-sm font-black text-white shadow-[0_15px_30px_-10px_rgba(249,115,22,0.6)] transition hover:scale-[1.02]"
          >
            <span
              className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition duration-700 group-hover:translate-x-full"
              aria-hidden="true"
            />
            <span className="relative z-10">Terapkan</span>
            <span
              className="relative z-10 grid h-5 w-5 place-items-center rounded-full bg-black/30 text- text-white"
              aria-hidden="true"
            >
              →
            </span>
          </button>

          {adaFilter && (
            <Link
              href="/event"
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-white/20 bg-white/7 px-5 py-3 text-sm font-black text-white backdrop-blur transition hover:bg-white hover:text-zinc-900"
            >
              ↺ Reset Filter
            </Link>
          )}

          <span className="ml-auto hidden self-center text-xs font-bold text-white/50 md:block">
            Tip: tekan Terapkan setelah ubah filter ✨
          </span>
        </div>
      </div>
    </form>
  );
}