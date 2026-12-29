import Link from "next/link";

// TODO: ganti dengan kontak asli sebelum dipublikasikan.
const EMAIL_KONTAK = "eventku@mail.com";
const WA_KONTAK = "6281234567890";
const WA_TAMPIL = "+62 812-3456-7890";

export default function KontakPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6">
      {/* HERO */}
      <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur md:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 rounded-full bg-pink-500/30 blur-3xl" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-72 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text- font-black tracking-[0.16em] text-white backdrop-blur">
            💬 HUBUNGI KAMI
          </span>

          <h1 className="mt-5 text-4xl font-black leading-[0.95] tracking-tight text-white md:text-6xl">
            Ngobrol Yuk,
            <br />
            <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-400 bg-clip-text text-transparent">
              Kami Fast Respon!
            </span>{" "}
            ⚡
          </h1>

          <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-white/65 md:text-base">
            Ada pertanyaan soal tiket, event, atau mau ngadain event di
            sekolah? Hubungi kami aja, dibalas secepatnya.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-black text-white">
              ⚡ Balas &lt; 1x24 jam kerja
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-black text-white">
              📍 Ruang OSIS, Gedung A Lt. 2
            </span>
          </div>
        </div>
      </div>

      {/* KARTU KONTAK */}
      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={`mailto:${EMAIL_KONTAK}`}
          className="group rounded-2xl border border-orange-400/25 bg-linear-to-br from-orange-500/10 to-amber-500/5 p-5 backdrop-blur transition hover:-translate-y-1.5 hover:border-orange-400/50 hover:shadow-[0_25px_50px_-15px_rgba(249,115,22,0.5)]"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-2xl shadow-lg shadow-orange-500/40 transition group-hover:-rotate-6 group-hover:scale-110">
            📧
          </div>
          <p className="mt-3 text-xs font-black tracking-wide text-white/50">
            EMAIL
          </p>
          <p className="mt-1 wrap-break-word text-base font-black text-orange-300 group-hover:underline">
            {EMAIL_KONTAK}
          </p>
          <p className="mt-1 text-sm font-medium text-white/60">
            Dibalas pada jam layanan
          </p>
          <p className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-black text-white">
            Kirim Email{" "}
            <span className="transition group-hover:translate-x-1">→</span>
          </p>
        </a>

        <a
          href={`https://wa.me/${WA_KONTAK}`}
          target="_blank"
          rel="noreferrer"
          className="group rounded-2xl border border-emerald-400/25 bg-linear-to-br from-emerald-500/10 to-teal-500/5 p-5 backdrop-blur transition hover:-translate-y-1.5 hover:border-emerald-400/50 hover:shadow-[0_25px_50px_-15px_rgba(16,185,129,0.5)]"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-emerald-400 to-green-500 text-2xl shadow-lg shadow-emerald-500/40 transition group-hover:-rotate-6 group-hover:scale-110">
            💬
          </div>
          <p className="mt-3 text-xs font-black tracking-wide text-white/50">
            WHATSAPP
          </p>
          <p className="mt-1 text-base font-black text-emerald-300 group-hover:underline">
            {WA_TAMPIL}
          </p>
          <p className="mt-1 text-sm font-medium text-white/60">
            Senin - Jumat, 08.00 - 16.00 WIB
          </p>
          <p className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-black text-white">
            Chat Sekarang{" "}
            <span className="transition group-hover:translate-x-1">→</span>
          </p>
        </a>

        <div className="rounded-2xl border border-violet-400/25 bg-linear-to-br from-violet-500/10 to-indigo-500/5 p-5 backdrop-blur">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-violet-400 to-indigo-500 text-2xl shadow-lg shadow-violet-500/40">
            📍
          </div>
          <p className="mt-3 text-xs font-black tracking-wide text-white/50">
            LOKASI
          </p>
          <p className="mt-1 text-base font-black text-white">
            Ruang OSIS, Gedung A Lantai 2
          </p>
          <p className="mt-1 text-sm font-medium text-white/60">
            Datang langsung pas jam istirahat
          </p>
          <p className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-black text-violet-300">
            📍 Gedung A • Lantai 2
          </p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-linear-to-br from-sky-500/10 to-blue-500/5 p-5 backdrop-blur">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-sky-400 to-blue-500 text-2xl shadow-lg shadow-sky-500/40">
            ⏰
          </div>
          <p className="mt-3 text-xs font-black tracking-wide text-white/50">
            JAM LAYANAN
          </p>
          <p className="mt-1 text-base font-black text-white">
            Senin - Jumat • 08.00 - 16.00 WIB
          </p>
          <p className="mt-1 text-sm font-medium text-white/60">
            Sabtu - Minggu libur • Dibalas hari kerja berikutnya
          </p>
        </div>
      </div>

      {/* FAQ MINI */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
        <p className="text-xs font-black tracking-[0.18em] text-amber-300">
          ❓ SERING DITANYAIN
        </p>
        <div className="mt-4 space-y-3">
          {[
            {
              q: "Tiketnya bisa dibatalin gak?",
              a: "Bisa. Buka halaman Pesanan, lalu klik Batalkan pada pesanan yang mau dibatalkan.",
            },
            {
              q: "Bayar di tempat atau online?",
              a: "Ikuti keterangan pada halaman event. Kalau eventnya gratis, kamu bisa langsung pesan tanpa bayar.",
            },
            {
              q: "Mau ngadain event, gimana caranya?",
              a: "Chat WA kami aja, ceritain ide event kamu. Kami bantu daftarin.",
            },
          ].map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-white/10 bg-[#120826]/60 p-4"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-black text-white [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="shrink-0 text-amber-300 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-1 text-sm leading-relaxed text-white/60">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      {/* BANNER BAWAH */}
      <div className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded- bg-linear-to-r from-violet-600 via-pink-500 to-orange-500 p-6 shadow-[0_30px_60px_-20px_rgba(236,72,153,0.6)] md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/20 blur-3xl" />
        <div className="relative min-w-0">
          <span className="rounded-full bg-black/25 px-3 py-1 text- font-black tracking-widest text-white backdrop-blur">
            🎪 PUNYA IDE EVENT?
          </span>
          <h2 className="mt-3 text-2xl font-black leading-tight text-white">
            Mau Ngadain Event di Sekolah? 🎪
          </h2>
          <p className="mt-1 text-sm font-medium text-white/85">
            Ceritain ide event kamu, kami bantu daftarin ke EventKu.
          </p>
        </div>
        <div className="relative flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${WA_KONTAK}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#120826]/85 px-6 py-3.5 text-sm font-black text-white shadow-xl ring-1 ring-white/25 backdrop-blur transition hover:scale-[1.03]"
          >
            Chat WA →
          </a>
          <Link
            href="/event"
            className="inline-flex min-h-12 items-center rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-black text-white backdrop-blur transition hover:bg-white/15 hover:text-white"
          >
            Lihat Event
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pb-2">
        <Link
          href="/"
          className="inline-flex min-h-12 items-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-black text-white backdrop-blur transition hover:bg-white/15 hover:text-white"
        >
          ← Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}