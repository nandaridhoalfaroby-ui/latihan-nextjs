// app/page.tsx
import Link from "next/link";
import { ambilEvents } from "@/data/ambil";
import { KATEGORI_EVENT, rupiah, persenTerisi } from "@/data/events";
import TrendingCarousel from "@/components/TrendingCarousel";

const IKON: Record<string, string> = {
  Workshop: "💻",
  Musik: "🎵",
  Olahraga: "⚽",
  Bazar: "🛍",
  Lomba: "🏆",
  Seminar: "🎤",
};

const GAYA: Record<string, { warna: string; iconBg: string; desc: string }> = {
  Workshop: {
    warna: "from-orange-500/25 to-amber-500/10 border-orange-400/25",
    iconBg: "from-orange-400 to-amber-400",
    desc: "Belajar skill baru",
  },
  Musik: {
    warna: "from-pink-500/25 to-rose-500/10 border-pink-400/25",
    iconBg: "from-pink-400 to-rose-500",
    desc: "Konser & pentas",
  },
  Olahraga: {
    warna: "from-emerald-500/25 to-teal-500/10 border-emerald-400/25",
    iconBg: "from-emerald-400 to-teal-400",
    desc: "Sehat & kompetitif",
  },
  Bazar: {
    warna: "from-amber-500/25 to-yellow-500/10 border-amber-400/25",
    iconBg: "from-amber-400 to-yellow-400",
    desc: "Jajan & belanja",
  },
  Lomba: {
    warna: "from-violet-500/25 to-purple-500/10 border-violet-400/25",
    iconBg: "from-violet-400 to-purple-500",
    desc: "Berkompetisi",
  },
  Seminar: {
    warna: "from-sky-500/25 to-indigo-500/10 border-sky-400/25",
    iconBg: "from-sky-400 to-indigo-500",
    desc: "Dengar & bertanya",
  },
};

function tanggalPendek(teks: string): string {
  const t = String(teks ?? "").slice(0, 10);
  const d = new Date(`${t}T00:00:00`);
  if (Number.isNaN(d.getTime())) return t || "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function Beranda() {
  const semua = await ambilEvents();
  const hariIni = new Date().toISOString().slice(0, 10);
  const mendatang = semua.filter(
    (e) => String(e.tanggal ?? "").slice(0, 10) >= hariIni
  );
  const terdekat = (mendatang.length > 0 ? mendatang : semua).slice(0, 6);
  const unggulan = mendatang[0] ?? null;

  const totalGratis = semua.filter((e) => Number(e.harga) === 0).length;
  const totalTerpesan = semua.reduce(
    (a, e) => a + Math.max(0, Number(e.terisi) || 0),
    0
  );
  const kategoriAda = KATEGORI_EVENT.filter((k) =>
    semua.some(
      (e) => String(e.kategori ?? "").trim().toLowerCase() === k.toLowerCase()
    )
  );

  return (
    <div className="w-full overflow-x-hidden text-white">
      <section className="relative w-full overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-[-10%] h-72 w-72 rounded-full bg-fuchsia-600/40 blur-3xl" />
          <div className="absolute right-[-5%] top-20 h-72 w-72 rounded-full bg-orange-500/40 blur-3xl" />
          <div className="absolute bottom-0 left-[35%] h-64 w-64 rounded-full bg-cyan-500/25 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-size-[56px_56px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-14 pt-10 sm:px-6 md:pt-14">
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="w-full min-w-0 max-w-2xl flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text- font-black tracking-[0.16em] text-white backdrop-blur">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  🎪 EVENTKU • EVENT SEKOLAH
                </span>
                {totalTerpesan > 0 && (
                  <span className="rounded-full bg-linear-to-r from-amber-400 to-pink-500 px-3 py-2 text- font-black tracking-widest text-white">
                    🎟 {totalTerpesan.toLocaleString("id-ID")} TIKET TERPESAN
                  </span>
                )}
              </div>

              <h1 className="mt-6 text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">
                Temukan Event
                <br />
                <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-500 bg-clip-text text-transparent">
                  Paling Seru
                </span>
                <br />
                di Sekolahmu!
              </h1>

              <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-white/70 md:text-lg">
                Workshop, lomba, musik, dan bazar. Semua event sekolah dalam
                satu tempat yang berwarna, cepat, dan gak pake ribet.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/event"
                  className="group relative inline-flex min-h-12 items-center overflow-hidden rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3.5 text-sm font-black text-white shadow-[0_18px_40px_-10px_rgba(249,115,22,0.7)] transition hover:scale-[1.03]"
                >
                  <span className="relative z-10">Jelajahi Event →</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/30 to-transparent transition duration-700 group-hover:translate-x-full"
                  />
                </Link>
                <Link
                  href="/pesanan"
                  className="inline-flex min-h-12 items-center rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-black text-white backdrop-blur transition hover:bg-white/20"
                >
                  🎟 Pesanan Saya
                </Link>
              </div>

              <div className="mt-9 grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur sm:p-4">
                  <p className="text-xl font-black leading-none sm:text-2xl">
                    {semua.length}
                  </p>
                  <p className="mt-1.5 text- font-bold tracking-wide text-white/60 sm:text-">
                    TOTAL EVENT
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur sm:p-4">
                  <p className="text-xl font-black leading-none text-emerald-300 sm:text-2xl">
                    {totalGratis}
                  </p>
                  <p className="mt-1.5 text- font-bold tracking-wide text-white/60 sm:text-">
                    EVENT GRATIS
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur sm:p-4">
                  <p className="text-xl font-black leading-none text-pink-300 sm:text-2xl">
                    {mendatang.length}
                  </p>
                  <p className="mt-1.5 text- font-bold tracking-wide text-white/60 sm:text-">
                    MASIH AKAN DATANG
                  </p>
                </div>
              </div>
            </div>

            {unggulan && (
              <div className="relative mx-auto hidden w-80 shrink-0 lg:block">
                <div
                  aria-hidden="true"
                  className="absolute -inset-6 rounded- bg-linear-to-br from-amber-400/30 via-pink-500/30 to-violet-500/30 blur-2xl"
                />
                <Link
                  href={`/event/${unggulan.id}`}
                  className="relative block rotate-2 rounded- border border-white/15 bg-[#1E103A]/90 p-4 shadow-2xl backdrop-blur transition hover:rotate-0"
                >
                  <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-pink-500 via-orange-400 to-amber-300">
                    <span className="text-7xl" aria-hidden="true">
                      {IKON[unggulan.kategori] ?? "🎪"}
                    </span>
                    <span className="absolute left-3 top-3 rounded-full bg-black/40 px-3 py-1 text- font-black tracking-widest text-white backdrop-blur">
                      ⏰ TERDEKAT
                    </span>
                    <span className="absolute bottom-3 right-3 shrink-0 whitespace-nowrap rounded-full bg-[#120826]/85 px-3 py-1 text- font-black text-emerald-300 ring-1 ring-white/20 backdrop-blur">
                      {Number(unggulan.harga) === 0
                        ? "🆓 GRATIS"
                        : rupiah(Number(unggulan.harga) || 0)}
                    </span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="wrap-break-word font-black leading-tight">
                        {unggulan.judul}
                      </p>
                      <p className="mt-1 wrap-break-word text-xs text-white/60">
                        {unggulan.lokasi} • {tanggalPendek(unggulan.tanggal)}
                      </p>
                    </div>
                    <span aria-hidden="true" className="shrink-0 text-lg">
                      {IKON[unggulan.kategori] ?? "🎪"}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-white/15 pt-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="h-2 w-24 shrink-0 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-amber-400 to-pink-500"
                          style={{ width: `${persenTerisi(unggulan)}%` }}
                        />
                      </div>
                      <span className="whitespace-nowrap text-xs font-bold text-white/60">
                        {persenTerisi(unggulan)}% habis
                      </span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded-full bg-white/10 px-3 py-1.5 text-xs font-black text-white ring-1 ring-white/20">
                      Lihat →
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-white/10 bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-2.5">
        <div className="flex w-max animate-[marquee_18s_linear_infinite] gap-8 whitespace-nowrap text-xs font-black tracking-widest text-white">
          {[0, 1].map((i) => (
            <span key={i} className="flex gap-8" aria-hidden={i === 1}>
              {KATEGORI_EVENT.map((k) => (
                <span key={k}>
                  {IKON[k]} {k.toUpperCase()} •
                </span>
              ))}
            </span>
          ))}
        </div>
        <style>{`@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text- font-black tracking-[0.2em] text-amber-300">
              ✨ MAU NGAPAIN HARI INI?
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight md:text-3xl">
              Pilih Vibes Kamu
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/70">
            {kategoriAda.length} Kategori Ada Isinya
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          {KATEGORI_EVENT.map((k) => {
            const gaya = GAYA[k];
            const jumlah = semua.filter(
              (e) =>
                String(e.kategori ?? "").trim().toLowerCase() ===
                k.toLowerCase()
            ).length;
            return (
              <Link
                key={k}
                href={`/event?kategori=${encodeURIComponent(k)}`}
                className={`group flex min-h-20 min-w-0 items-center gap-3 rounded-2xl border bg-linear-to-br p-4 transition hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.6)] ${gaya.warna}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-2xl shadow-lg transition group-hover:-rotate-6 group-hover:scale-110 ${gaya.iconBg}`}
                >
                  {IKON[k]}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-black">{k}</span>
                  <span className="block truncate text-xs font-medium text-white/60">
                    {gaya.desc}
                  </span>
                  <span className="mt-1 block text-xs font-black text-white/80 group-hover:text-amber-300">
                    {jumlah} event →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-10 pt-12 sm:px-6">
        <TrendingCarousel events={terdekat} />
        {terdekat.length === 0 && (
          <div className="mt-7 rounded-2xl border border-dashed border-white/20 bg-white/5 p-10 text-center">
            <p className="text-5xl" aria-hidden="true">
              🎪
            </p>
            <p className="mt-2 font-black">Belum ada event</p>
            <p className="text-sm text-white/60">
              Event baru bakal muncul di sini begitu ditambah admin.
            </p>
          </div>
        )}
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded- bg-linear-to-r from-violet-600 via-pink-500 to-orange-500 p-7 shadow-[0_30px_60px_-20px_rgba(236,72,153,0.6)] sm:p-9 md:flex-row md:items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/20 blur-3xl"
          />
          <div className="relative">
            <span className="rounded-full bg-black/25 px-3 py-1 text- font-black tracking-widest text-white backdrop-blur">
              ⏰ JANGAN DITUNDA
            </span>
            <p className="mt-3 text-2xl font-black leading-tight md:text-3xl">
              Jangan Sampai Kehabisan Tiket! 🎟
            </p>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/85">
              Event favorit kamu bisa habis kapan aja. Cek sekarang, pesan
              sekarang, hadir bareng teman-teman.
            </p>
          </div>
          <Link
            href="/event"
            className="relative inline-flex min-h-12 shrink-0 items-center rounded-full bg-white px-7 py-3.5 text-sm font-black text-zinc-900 shadow-xl transition hover:scale-[1.04]"
          >
            Lihat Event →
          </Link>
        </div>
      </section>
    </div>
  );
}