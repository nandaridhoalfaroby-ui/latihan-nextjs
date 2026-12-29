import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto mt-2 w-full max-w-xl space-y-5 px-4 sm:px-0">
      {/* KARTU 404 UTAMA */}
      <div className="overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 text-center shadow-[0_25px_50px_-15px_rgba(0,0,0,0.6)] backdrop-blur">
        {/* Banner gradient */}
        <div className="relative overflow-hidden bg-linear-to-br from-[#FFC837] via-[#FFB020] to-[#FF7A18] px-6 py-8 md:py-10">
          <div className="absolute -left-8 -top-8 h-28 w-28 rounded-full bg-white/20" />
          <div className="absolute -bottom-8 -right-6 h-32 w-32 rounded-full bg-white/30" />
          <div className="relative">
            <div className="animate-float mx-auto grid h-20 w-20 place-items-center rounded-2xl border border-white/20 bg-[#120826]/85 text-4xl shadow-xl backdrop-blur">
              🎪
            </div>
            <h1 className="mt-4 text-6xl font-black leading-none tracking-tight text-white drop-shadow-lg md:text-7xl">
              404
            </h1>
            <span className="mt-2 inline-flex rounded-full bg-black/40 px-3.5 py-1.5 text- font-black tracking-widest text-[#FFC837] ring-1 ring-white/20 backdrop-blur">
              HALAMAN TIDAK DITEMUKAN
            </span>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <p className="text-base font-bold leading-relaxed text-white/85">
            Yah, halaman yang kamu cari tidak ada. 😅
          </p>
          <p className="mt-1 text-xs font-medium text-white/50">
            Mungkin eventnya udah selesai atau linknya salah ketik.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-6 py-3 text-sm font-black text-white shadow-lg shadow-orange-500/30 transition-all hover:-translate-y-0.5"
            >
              ← Kembali ke Beranda
            </Link>
            <Link
              href="/event"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-black text-white backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white/15"
            >
              Lihat Event →
            </Link>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text- font-bold tracking-wider text-white/40">
            <span className="h-px w-6 bg-white/20" />
            EVENTKU • 404
            <span className="h-px w-6 bg-white/20" />
          </div>
        </div>
      </div>

      {/* SHORTCUT WARNA-WARNI */}
      <div className="grid grid-cols-3 gap-3">
        <Link
          href="/"
          className="rounded-2xl border border-orange-400/25 bg-orange-500/15 p-4 text-center transition hover:-translate-y-1 hover:bg-orange-500/20 hover:shadow-lg"
        >
          <p className="text-2xl">🏠</p>
          <p className="mt-1 text-xs font-black text-white">Beranda</p>
        </Link>
        <Link
          href="/event"
          className="rounded-2xl border border-emerald-400/25 bg-emerald-500/15 p-4 text-center transition hover:-translate-y-1 hover:bg-emerald-500/20 hover:shadow-lg"
        >
          <p className="text-2xl">🎪</p>
          <p className="mt-1 text-xs font-black text-white">Event</p>
        </Link>
        <Link
          href="/favorit"
          className="rounded-2xl border border-pink-400/25 bg-pink-500/15 p-4 text-center transition hover:-translate-y-1 hover:bg-pink-500/20 hover:shadow-lg"
        >
          <p className="text-2xl">❤</p>
          <p className="mt-1 text-xs font-black text-white">Favorit</p>
        </Link>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: rotate(-3deg) translateY(0); }
          50% { transform: rotate(-3deg) translateY(-6px); }
        }
        .animate-float { animation: float 3s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-float { animation: none; }
        }
      `}</style>
    </div>
  );
}