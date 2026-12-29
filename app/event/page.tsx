// app/event/page.tsx - KATALOG EVENT (SERVER)
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

function getSupabase() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";

  // Katalog itu publik, jadi pakai kunci publik + policy SELECT untuk anon.
  // Secret key hanya cadangan sementara, bukan solusi permanen.
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";

  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

type EventRow = {
  id: number;
  judul?: string | null;
  kategori?: string | null;
  tanggal?: string | null;
  lokasi?: string | null;
  harga?: number | null;
  kuota?: number | null;
  terisi?: number | null;
  gambar?: string | null;
  deskripsi?: string | null;
};

const KATEGORIS = ["Semua", "Workshop", "Olahraga", "Musik", "Bazar", "Lomba", "Seminar"];

function rupiah(n: number) {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

export default async function KatalogEventPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; kategori?: string | string[] }>;
}) {
  const params = await searchParams;
  const qMentah = Array.isArray(params.q) ? params.q[0] : params.q;
  const kategoriMentah = Array.isArray(params.kategori)
    ? params.kategori[0]
    : params.kategori;

  const q = (qMentah || "").trim().slice(0, 100);
  const qKecil = q.toLowerCase();
  const filterKategori = KATEGORIS.includes(kategoriMentah || "")
    ? (kategoriMentah as string)
    : "Semua";

  let list: EventRow[] = [];
  let gagal = false;

  const supabase = getSupabase();
  if (!supabase) {
    gagal = true;
  } else {
    const { data, error } = await supabase
      .from("events")
      .select("id,judul,kategori,tanggal,lokasi,harga,kuota,terisi,gambar,deskripsi")
      .order("tanggal", { ascending: true })
      .limit(200);

    if (error) {
      console.error("Gagal ambil katalog event:", error.message);
      gagal = true;
    } else {
      list = (data || []) as EventRow[];
    }
  }

  const tampil = list.filter((ev) => {
    const judul = (ev.judul || "").toLowerCase();
    const kategori = ev.kategori || "Event";
    const lokasi = (ev.lokasi || "").toLowerCase();
    if (filterKategori !== "Semua" && kategori !== filterKategori) return false;
    if (
      qKecil &&
      !judul.includes(qKecil) &&
      !lokasi.includes(qKecil) &&
      !kategori.toLowerCase().includes(qKecil)
    ) {
      return false;
    }
    return true;
  });

  const totalGratis = tampil.filter((ev) => Number(ev.harga || 0) === 0).length;

  return (
    <main className="min-h-screen w-full bg-[#120826] px-4 pb-16 pt-7 text-white sm:px-6">
      <div className="mx-auto w-full max-w-6xl">
        <div className="relative overflow-hidden rounded- bg-linear-to-br from-[#1E103A] via-[#4C1D95] to-[#7C3AED] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-pink-500/30 blur-3xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-amber-400 px-3 py-1.5 text- font-black text-[#120826]">
                🎪 KATALOG EVENT • {tampil.length} EVENT
              </span>
            </div>

            <h1 className="mt-4 text-4xl font-black leading-[1.05] sm:text-5xl">
              Cari Event Seru,
              <br />
              <span className="bg-linear-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
                Pesan
              </span>{" "}
              &amp; Hadir!
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-violet-200">
              Semua event sekolah dalam satu tempat. Tinggal cari, klik, pesan!
            </p>

            <form action="/event" method="get" className="mt-5 flex flex-wrap gap-2.5">
              <input
                name="q"
                defaultValue={q}
                maxLength={100}
                placeholder="Cari event, misal: Futsal, Musik, Workshop..."
                className="min-h-12 min-w-0 flex-1 basis-64 rounded-full border border-violet-600 bg-[#120826] px-5 py-3.5 text-base text-white outline-none placeholder:text-white/35 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30"
              />
              <select
                name="kategori"
                defaultValue={filterKategori}
                className="min-h-12 rounded-full border border-violet-600 bg-[#120826] px-4 py-3.5 text-base text-white outline-none focus:border-amber-400"
              >
                {KATEGORIS.map((k) => (
                  <option key={k} value={k}>
                    {k === "Semua" ? "Semua Kategori" : k}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="min-h-12 rounded-full bg-linear-to-r from-amber-400 to-pink-500 px-6 py-3.5 font-black text-white transition hover:scale-[1.03]"
              >
                🔍 Cari
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2 text-">
              <span className="rounded-full bg-[#2E1065] px-3 py-1.5">
                🎟 {tampil.length} Event Tersedia
              </span>
              <span className="rounded-full bg-[#2E1065] px-3 py-1.5">
                🆓 {totalGratis} Gratis
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {KATEGORIS.map((k) => {
            const query = new URLSearchParams();
            if (k !== "Semua") query.set("kategori", k);
            if (q) query.set("q", q);
            const href = query.toString() ? `/event?${query.toString()}` : "/event";
            const aktif = filterKategori === k;
            return (
              <Link
                key={k}
                href={href}
                className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text- font-extrabold transition ${
                  aktif
                    ? "border-transparent bg-linear-to-r from-amber-400 to-pink-500 text-white"
                    : "border-[#4C1D95] bg-[#1E103A] text-violet-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {k === "Semua" ? "🏠 Semua" : `🎪 ${k}`}
              </Link>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-violet-200">
          Menampilkan <b className="text-amber-300">{tampil.length} event</b>
          {filterKategori !== "Semua" ? ` kategori ${filterKategori}` : ""}
          {q ? ` untuk "${q}"` : ""}
        </p>

        {gagal && (
          <div className="mt-4 rounded-2xl border border-red-400/50 bg-red-950/70 p-4 text-sm font-bold text-red-200">
            ⚠ Data event lagi gagal dimuat. Coba refresh sebentar lagi.
          </div>
        )}

        {!gagal && tampil.length === 0 ? (
          <div className="mt-5 rounded- border border-dashed border-violet-600 bg-[#1E103A] p-10 text-center">
            <div className="text-4xl">🔍</div>
            <p className="mt-2 text-lg font-black">Event tidak ditemukan</p>
            <p className="mt-1 text- text-violet-300">
              Coba kata kunci atau kategori lain.
            </p>
            <Link
              href="/event"
              className="mt-4 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 to-pink-500 px-6 py-3 font-black text-white transition hover:scale-[1.03]"
            >
              Tampilkan Semua Event
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tampil.map((ev) => {
              const judul = ev.judul || "(Tanpa Judul)";
              const kategori = ev.kategori || "Event";
              const harga = Math.max(0, Number(ev.harga) || 0);
              const kuota = Math.max(0, Number(ev.kuota) || 0);
              const terisi = Math.max(0, Number(ev.terisi) || 0);
              const sisa = Math.max(0, kuota - terisi);

              return (
                <Link
                  key={ev.id}
                  href={`/event/${ev.id}`}
                  className="group block overflow-hidden rounded-[1.5rem] border border-[#4C1D95] bg-[#1E103A] text-white transition hover:-translate-y-1 hover:border-pink-400/50"
                >
                  <div className="relative">
                    {ev.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ev.gambar}
                        alt={judul}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="block h-44 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center bg-linear-to-br from-violet-600 via-pink-500 to-orange-400 text-6xl">
                        🎪
                      </div>
                    )}
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-black text-[#120826] ${
                        harga === 0 ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                    >
                      {harga === 0 ? "GRATIS" : rupiah(harga)}
                    </span>
                    <span className="absolute left-3 top-3 rounded-full bg-[#120826]/90 px-2.5 py-1 text- font-black">
                      {kategori}
                    </span>
                  </div>

                  <div className="p-5">
                    <b className="block wrap-break-word text-lg leading-snug group-hover:text-pink-300">
                      {judul}
                    </b>
                    <div className="mt-2 wrap-break-word text- text-violet-200">
                      📅 {ev.tanggal || "-"} • 📍 {ev.lokasi || "-"}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-violet-300">
                      {ev.deskripsi || "Tanpa deskripsi"}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="text- text-violet-200">
                        {sisa === 0 ? "🔴 Habis" : `🎟 Sisa ${sisa}/${kuota}`}
                      </span>
                      <span className="rounded-full bg-linear-to-r from-amber-400 to-pink-500 px-4 py-2 text- font-black">
                        Lihat →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-linear-to-r from-violet-500 via-pink-500 to-amber-400 p-6">
          <div className="min-w-0">
            <div className="text-xs font-black tracking-widest">⚡ JANGAN DITUNDA</div>
            <b className="mt-1 block text-xl">Jangan Sampai Kehabisan Tiket! 🎟</b>
            <div className="text- text-white/90">
              Event favorit kamu bisa habis kapan aja. Cek sekarang, pesan sekarang.
            </div>
          </div>
          <Link
            href="/event"
            className="inline-flex min-h-12 shrink-0 items-center rounded-full bg-[#120826] px-6 py-3 font-black text-white ring-1 ring-white/25 transition hover:scale-[1.03]"
          >
            Lihat Event →
          </Link>
        </div>
      </div>
    </main>
  );
}