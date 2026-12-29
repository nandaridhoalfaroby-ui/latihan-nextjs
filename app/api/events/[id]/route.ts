// app/api/events/[id]/route.ts - GET 1 event + PUT ubah + DELETE hapus (admin)
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const KOLOM = "id,judul,deskripsi,kategori,tanggal,lokasi,harga,kuota,terisi,gambar";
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
  return tokenSah((await cookies()).get(NAMA_COOKIE)?.value);
}

function idSah(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function teks(nilai: unknown, maks: number): string {
  return String(nilai ?? "").trim().slice(0, maks);
}

function bilangan(nilai: unknown, min: number, maks: number): number | null {
  const n = Number(nilai);
  if (!Number.isFinite(n)) return null;
  const bulat = Math.floor(n);
  return bulat < min || bulat > maks ? null : bulat;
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

const belumMasuk = () =>
  NextResponse.json(
    { ok: false, error: "Kamu belum masuk sebagai admin." },
    { status: 401 }
  );

const belumKonfigurasi = () =>
  NextResponse.json(
    { ok: false, error: "Server belum dikonfigurasi." },
    { status: 500 }
  );

// GET /api/events/1 - publik. Bentuknya data event langsung,
// karena halaman /pesan membaca d.judul, d.harga, dst.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const eventId = idSah((await params).id);
  if (eventId === null) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  const sb = supabaseServer();
  if (!sb) return belumKonfigurasi();

  const { data, error } = await sb
    .from("events")
    .select(KOLOM)
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    console.error("Supabase GET event error:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal mengambil data event." },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json(data);
}

// PUT /api/events/1 - khusus admin
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await sudahMasukAdmin())) return belumMasuk();

  const eventId = idSah((await params).id);
  if (eventId === null) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  const sb = supabaseAdmin();
  if (!sb) return belumKonfigurasi();

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }

  const payload: Record<string, unknown> = {};

  if (body.judul !== undefined) {
    const judul = teks(body.judul, 150);
    if (!judul) {
      return NextResponse.json({ ok: false, error: "Judul tidak boleh kosong." }, { status: 400 });
    }
    payload.judul = judul;
  }
  if (body.deskripsi !== undefined) payload.deskripsi = teks(body.deskripsi, 3000);
  if (body.lokasi !== undefined) payload.lokasi = teks(body.lokasi, 200);

  if (body.kategori !== undefined) {
    const kategori = teks(body.kategori, 30);
    if (!KATEGORI_SAH.includes(kategori)) {
      return NextResponse.json({ ok: false, error: "Kategori tidak dikenal." }, { status: 400 });
    }
    payload.kategori = kategori;
  }

  if (body.tanggal !== undefined) {
    const tanggal = teks(body.tanggal, 10);
    if (!tanggalSah(tanggal)) {
      return NextResponse.json({ ok: false, error: "Tanggal tidak valid." }, { status: 400 });
    }
    payload.tanggal = tanggal;
  }

  if (body.gambar !== undefined) {
    const gambar = teks(body.gambar, 1000);
    if (!gambarSah(gambar)) {
      return NextResponse.json(
        { ok: false, error: "Alamat gambar harus diawali http:// atau https://" },
        { status: 400 }
      );
    }
    payload.gambar = gambar || null;
  }

  if (body.harga !== undefined) {
    const harga = bilangan(body.harga, 0, 100_000_000);
    if (harga === null) {
      return NextResponse.json({ ok: false, error: "Harga tidak valid." }, { status: 400 });
    }
    payload.harga = harga;
  }

  if (body.kuota !== undefined) {
    const kuota = bilangan(body.kuota, 1, 100_000);
    if (kuota === null) {
      return NextResponse.json({ ok: false, error: "Kuota tidak valid." }, { status: 400 });
    }
    payload.kuota = kuota;
  }

  // terisi sengaja tidak bisa diubah lewat sini.
  // Angka itu harus bergerak karena pesanan masuk/dibatalkan,
  // bukan diketik manual sampai tidak cocok dengan tabel pesanan.

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ ok: false, error: "Tidak ada perubahan." }, { status: 400 });
  }

  // Kuota baru tidak boleh lebih kecil dari yang sudah terisi.
  if (payload.kuota !== undefined) {
    const { data: lama, error: galatLama } = await sb
      .from("events")
      .select("terisi")
      .eq("id", eventId)
      .maybeSingle();

    if (galatLama) {
      console.error("Supabase cek kuota error:", galatLama);
      return NextResponse.json({ ok: false, error: "Gagal mengubah event." }, { status: 500 });
    }
    if (!lama) {
      return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
    }
    if ((payload.kuota as number) < Number(lama.terisi || 0)) {
      return NextResponse.json(
        { ok: false, error: "Kuota tidak boleh lebih kecil dari jumlah terisi." },
        { status: 400 }
      );
    }
  }

  const { data, error } = await sb
    .from("events")
    .update(payload)
    .eq("id", eventId)
    .select(KOLOM)
    .maybeSingle();

  if (error) {
    console.error("Supabase PUT event error:", error);
    return NextResponse.json({ ok: false, error: "Gagal mengubah event." }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, event: data });
}

// DELETE /api/events/1 - khusus admin
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await sudahMasukAdmin())) return belumMasuk();

  const eventId = idSah((await params).id);
  if (eventId === null) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  const sb = supabaseAdmin();
  if (!sb) return belumKonfigurasi();

  const { data, error } = await sb
    .from("events")
    .delete()
    .eq("id", eventId)
    .select("id");

  if (error) {
    console.error("Supabase DELETE event error:", error);
    return NextResponse.json({ ok: false, error: "Gagal menghapus event." }, { status: 500 });
  }
  if (!data || data.length === 0) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}