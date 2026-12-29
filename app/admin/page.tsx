// app/admin/page.tsx - Dashboard Admin EventKu
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";
import { rupiah } from "@/data/events";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Pesanan = {
  nomor: string;
  nama: string | null;
  email: string | null;
  judul: string | null;
  jumlah: number | null;
  total: number | null;
};

function supabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const navBtn =
  "inline-flex min-h-11 items-center rounded-full bg-[#2E1065] px-4 py-2 text- font-extrabold text-white transition hover:bg-[#3B1A7A]";
const actionBtn =
  "inline-flex min-h-12 items-center rounded-full border border-[#4C1D95] bg-[#2E1065] px-5 py-3 font-extrabold text-white transition hover:bg-[#3B1A7A]";

export default async function AdminDashboard() {
  if (!tokenSah((await cookies()).get(NAMA_COOKIE)?.value)) {
    redirect("/login?next=/admin");
  }

  const sb = supabaseAdmin();

  let totalEvent = 0;
  let semuaPesanan: Pesanan[] = [];
  let galat = "";

  if (!sb) {
    galat = "Server belum dikonfigurasi. Cek SUPABASE_SECRET_KEY di .env.local / Vercel.";
  } else {
    const [hasilEvent, hasilPesanan] = await Promise.all([
      sb.from("events").select("id", { count: "exact", head: true }),
      sb.from("pesanan").select("nomor,nama,email,judul,jumlah,total").limit(10000),
    ]);

    if (hasilEvent.error || hasilPesanan.error) {
      console.error("Dashboard admin gagal:", hasilEvent.error, hasilPesanan.error);
      galat = "Gagal mengambil data dari database.";
    } else {
      totalEvent = hasilEvent.count ?? 0;
      semuaPesanan = (hasilPesanan.data ?? []) as Pesanan[];
    }
  }

  const totalPesanan = semuaPesanan.length;
  const totalTiket = semuaPesanan.reduce(
    (s, p) => s + Math.max(0, Number(p.jumlah) || 0),
    0
  );
  const totalPemasukan = semuaPesanan.reduce(
    (s, p) => s + Math.max(0, Number(p.total) || 0),
    0
  );
  const pesananBerbayar = semuaPesanan.filter((p) => Number(p.total) > 0).length;
  const pesananGratis = totalPesanan - pesananBerbayar;
  const terbaru = semuaPesanan.slice(-5).reverse();

  return (
    <main className="min-h-screen w-full bg-[#120826] px-4 pb-16 text-white" style={{ colorScheme: "dark" }}>
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2E1065] py-5">
          <div>
            <p className="text-xl font-black">
              Panel Admin <span className="text-pink-400">EventKu</span>
            </p>
            <p className="text- text-violet-300">Kelola event &amp; pesanan</p>
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Menu admin">
            <Link href="/admin" aria-current="page" className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text- font-extrabold text-[#120826]">
              📊 Dashboard
            </Link>
            <Link href="/admin/event" className={navBtn}>🎪 Event</Link>
            <Link href="/admin/pesanan" className={navBtn}>🧾 Pesanan</Link>
            <Link href="/" className={navBtn}>🏠 Lihat Web</Link>
            <Link href="/admin/logout" className="inline-flex min-h-11 items-center rounded-full bg-red-600 px-4 py-2 text- font-extrabold text-white transition hover:bg-red-500">
              🚪 Keluar
            </Link>
          </nav>
        </div>

        {galat && (
          <p role="alert" className="mt-5 rounded-2xl border border-red-400/40 bg-red-500/15 px-5 py-4 font-bold text-red-200">
            ⚠ {galat}
          </p>
        )}

        <section className="mt-5 rounded- border border-[#4C1D95] bg-[#1E103A] p-5 sm:p-6">
          <p className="text- font-black tracking-[0.2em] text-amber-400">
            ● 📊 DASHBOARD ADMIN
          </p>
          <h1 className="mt-2.5 text-3xl font-black leading-tight">
            Halo Admin,{" "}
            <span className="bg-linear-to-r from-amber-400 to-pink-400 bg-clip-text text-transparent">
              Semua Terkendali!
            </span>
          </h1>
          <p className="mt-1.5 text-violet-200">
            Pantau event, pesanan, dan tiket dari sini.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="TOTAL EVENT" value={String(totalEvent)} warna="text-amber-500" bar="bg-amber-500" />
            <Stat label="TOTAL PESANAN" value={String(totalPesanan)} warna="text-pink-400" bar="bg-pink-400" />
            <Stat label="TOTAL TIKET" value={String(totalTiket)} warna="text-cyan-400" bar="bg-cyan-400" />
            <Stat
              label="TOTAL PEMASUKAN"
              value={totalPemasukan > 0 ? rupiah(totalPemasukan) : "Gratis"}
              warna="text-amber-400"
              bar="bg-amber-400"
              sub={`${pesananGratis} pesanan gratis • ${pesananBerbayar} berbayar`}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link href="/admin/event" className="inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-500 to-pink-500 px-5 py-3 font-black text-white transition hover:scale-[1.02]">
              ➕ Tambah Event
            </Link>
            <Link href="/admin/pesanan" className={actionBtn}>🧾 Kelola Pesanan →</Link>
            <Link href="/admin/event" className={actionBtn}>🎪 Kelola Event →</Link>
            <Link href="/" className={actionBtn}>👀 Lihat Web</Link>
          </div>
        </section>

        <section className="mt-5 rounded- border border-[#4C1D95] bg-[#1E103A] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-black">Pesanan Terbaru</h2>
              <p className="mt-1 text- text-violet-300">
                5 pesanan terakhir dari database.
              </p>
            </div>
            <Link href="/admin/pesanan" className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-[#2E1065] px-4 py-2 font-extrabold text-white transition hover:bg-[#3B1A7A]">
              Semua →
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {terbaru.length === 0 && (
              <p className="text-violet-300">Belum ada pesanan.</p>
            )}
            {terbaru.map((p) => (
              <div
                key={p.nomor}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#4C1D95] bg-[#120826] p-4"
              >
                <div className="min-w-0">
                  <p className="wrap-break-word font-black">{p.judul || "Event tanpa judul"}</p>
                  <p className="mt-1 wrap-break-word text- text-violet-200">
                    👤 {p.nama || "-"} • 📧 {p.email || "-"} • 🎟 {Math.max(0, Number(p.jumlah) || 0)} tiket
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-black text-amber-400">
                    {Number(p.total) > 0 ? rupiah(Number(p.total)) : "Gratis"}
                  </p>
                  <p className="text-xs text-violet-300">#{p.nomor}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  warna,
  bar,
  sub,
}: {
  label: string;
  value: string;
  warna: string;
  bar: string;
  sub?: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#4C1D95] bg-[#120826] p-4">
      <p className="text-xs font-extrabold tracking-wider text-violet-300">{label}</p>
      <p className={`mt-1 wrap-break-word text-2xl font-black sm:text- ${warna}`}>
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-violet-200">{sub}</p>}
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#2E1065]" aria-hidden="true">
        <div className={`h-full w-[70%] rounded-full ${bar}`} />
      </div>
    </div>
  );
}