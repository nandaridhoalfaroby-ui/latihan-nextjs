// app/api/seed/route.ts - POST /api/seed, khusus admin
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function supabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function tanggalMaju(hari: number): string {
  const d = new Date();
  d.setDate(d.getDate() + hari);
  return d.toISOString().slice(0, 10);
}

function contoh() {
  return [
    { judul: "Workshop React Dasar", deskripsi: "Belajar React dari nol, bikin web interaktif bareng mentor.", kategori: "Workshop", tanggal: tanggalMaju(7), lokasi: "Lab Komputer", harga: 0, kuota: 50, terisi: 0, gambar: null },
    { judul: "Konser Musik Sekolah", deskripsi: "Pentas band sekolah, nyanyi bareng, seru-seruan.", kategori: "Musik", tanggal: tanggalMaju(10), lokasi: "Aula Sekolah", harga: 15000, kuota: 200, terisi: 0, gambar: null },
    { judul: "Turnamen Futsal Antar Kelas", deskripsi: "Rebut piala juara, dukung kelasmu jadi yang terbaik.", kategori: "Olahraga", tanggal: tanggalMaju(12), lokasi: "Lapangan Sekolah", harga: 0, kuota: 80, terisi: 0, gambar: null },
    { judul: "Bazar Makanan & Kreativitas", deskripsi: "Jajan enak + beli karya teman-teman, murah meriah.", kategori: "Bazar", tanggal: tanggalMaju(14), lokasi: "Halaman Sekolah", harga: 0, kuota: 100, terisi: 0, gambar: null },
    { judul: "Lomba Desain Poster", deskripsi: "Tunjukin bakat desainmu, hadiah menarik menanti.", kategori: "Lomba", tanggal: tanggalMaju(17), lokasi: "Ruang Seni", harga: 5000, kuota: 30, terisi: 0, gambar: null },
    { judul: "Workshop Fotografi HP", deskripsi: "Bikin foto HP lo jadi kaya fotografer profesional.", kategori: "Workshop", tanggal: tanggalMaju(20), lokasi: "Perpustakaan", harga: 0, kuota: 40, terisi: 0, gambar: null },
  ];
}

export async function POST() {
  if (!tokenSah((await cookies()).get(NAMA_COOKIE)?.value)) {
    return NextResponse.json(
      { ok: false, error: "Kamu belum masuk sebagai admin." },
      { status: 401 }
    );
  }

  const sb = supabaseAdmin();
  if (!sb) {
    console.error("SUPABASE_SECRET_KEY belum ada");
    return NextResponse.json(
      { ok: false, error: "Server belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const daftar = contoh();

  const { data: sudahAda, error: galatCek } = await sb
    .from("events")
    .select("judul")
    .in("judul", daftar.map((e) => e.judul));

  if (galatCek) {
    console.error("Seed cek event gagal:", galatCek);
    return NextResponse.json({ ok: false, error: "Gagal memeriksa event." }, { status: 500 });
  }

  const judulAda = new Set((sudahAda ?? []).map((e) => String(e.judul)));
  const belumAda = daftar.filter((e) => !judulAda.has(e.judul));

  if (belumAda.length === 0) {
    return NextResponse.json({
      ok: true,
      inserted: 0,
      message: "Semua event contoh sudah ada.",
    });
  }

  const { data, error } = await sb
    .from("events")
    .insert(belumAda)
    .select("id,judul,kategori,tanggal,lokasi,harga,kuota,terisi,gambar");

  if (error) {
    console.error("Seed insert gagal:", error);
    return NextResponse.json({ ok: false, error: "Gagal memasukkan event contoh." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, inserted: data?.length ?? 0, events: data ?? [] });
}