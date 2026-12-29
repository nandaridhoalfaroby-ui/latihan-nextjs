// app/api/events/route.ts - GET semua event + POST tambah event (admin)
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const KATEGORI_SAH = ["Workshop", "Olahraga", "Musik", "Bazar", "Lomba", "Seminar"];

function supabaseServer() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "";
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function supabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function sudahMasukAdmin(): Promise<boolean> {
  const token = (await cookies()).get(NAMA_COOKIE)?.value;
  return tokenSah(token);
}

function teks(nilai: unknown, maks: number): string {
  return String(nilai ?? "").trim().slice(0, maks);
}

function bilangan(nilai: unknown, min: number, maks: number): number | null {
  const n = Number(nilai);
  if (!Number.isFinite(n)) return null;
  const bulat = Math.floor(n);
  if (bulat < min || bulat > maks) return null;
  return bulat;
}

function tanggalSah(nilai: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return false;
  const d = new Date(`${nilai}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === nilai;
}

function gambarSah(nilai: string): boolean {
  if (!nilai) return true;
  try {
    const u = new URL(nilai);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// GET /api/events - publik, cuma kolom yang memang ditampilkan
export async function GET() {
  const sb = supabaseServer();
  if (!sb) {
    console.error("Konfigurasi Supabase belum lengkap");
    return NextResponse.json(
      { ok: false, error: "Server belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const { data, error } = await sb
    .from("events")
    .select("id,judul,deskripsi,kategori,tanggal,lokasi,harga,kuota,terisi,gambar")
    .order("tanggal", { ascending: true })
    .limit(200);

  if (error) {
    console.error("Supabase GET events error:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal mengambil data event." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, events: data ?? [] });
}

// POST /api/events - khusus admin yang sudah login
export async function POST(req: Request) {
  if (!(await sudahMasukAdmin())) {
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

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { ok: false, error: "Data yang dikirim tidak valid." },
      { status: 400 }
    );
  }

  const judul = teks(body.judul, 150);
  const tanggal = teks(body.tanggal, 10);
  const kategori = teks(body.kategori, 30) || "Workshop";
  const gambar = teks(body.gambar, 1000);
  const harga = bilangan(body.harga ?? 0, 0, 100_000_000);
  const kuota = bilangan(body.kuota ?? 50, 1, 100_000);

  if (!judul) {
    return NextResponse.json(
      { ok: false, error: "Judul wajib diisi." },
      { status: 400 }
    );
  }
  if (!tanggalSah(tanggal)) {
    return NextResponse.json(
      { ok: false, error: "Tanggal wajib format YYYY-MM-DD dan tanggal beneran." },
      { status: 400 }
    );
  }
  if (!KATEGORI_SAH.includes(kategori)) {
    return NextResponse.json(
      { ok: false, error: "Kategori tidak dikenal." },
      { status: 400 }
    );
  }
  if (harga === null || kuota === null) {
    return NextResponse.json(
      { ok: false, error: "Harga dan kuota harus angka yang masuk akal." },
      { status: 400 }
    );
  }
  if (!gambarSah(gambar)) {
    return NextResponse.json(
      { ok: false, error: "Alamat gambar harus diawali http:// atau https://" },
      { status: 400 }
    );
  }

  const payload = {
    judul,
    deskripsi: teks(body.deskripsi, 3000),
    kategori,
    tanggal,
    lokasi: teks(body.lokasi, 200),
    harga,
    kuota,
    // Event baru selalu mulai dari nol. Jangan percaya kiriman client.
    terisi: 0,
    gambar: gambar || null,
  };

  const { data, error } = await sb
    .from("events")
    .insert(payload)
    .select("id,judul,deskripsi,kategori,tanggal,lokasi,harga,kuota,terisi,gambar")
    .single();

  if (error) {
    console.error("Supabase POST events error:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan event." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, event: data }, { status: 201 });
}