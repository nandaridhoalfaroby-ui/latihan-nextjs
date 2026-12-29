// app/api/pesanan/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const KOLOM = "nomor,nama,email,event_id,judul,jumlah,total";
const MAKS_TIKET = 10;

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

function teks(nilai: unknown, maks: number): string {
  return String(nilai ?? "").trim().slice(0, maks);
}

function emailSah(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const belumKonfigurasi = () =>
  NextResponse.json({ ok: false, error: "Server belum dikonfigurasi." }, { status: 500 });

// GET /api/pesanan
// Admin: semua pesanan. User: wajib ?nomor=...&email=... dan harus cocok.
export async function GET(req: Request) {
  const sb = supabaseAdmin();
  if (!sb) return belumKonfigurasi();

  if (await sudahMasukAdmin()) {
    const { data, error } = await sb
      .from("pesanan")
      .select(KOLOM)
      .limit(500);

    if (error) {
      console.error("Supabase GET pesanan error:", error);
      return NextResponse.json(
        { ok: false, error: "Gagal mengambil data pesanan." },
        { status: 500 }
      );
    }
    return NextResponse.json({ ok: true, pesanan: data ?? [] });
  }

  const { searchParams } = new URL(req.url);
  const nomor = teks(searchParams.get("nomor"), 64);
  const email = teks(searchParams.get("email"), 150).toLowerCase();

  if (!nomor || !emailSah(email)) {
    return NextResponse.json(
      { ok: false, error: "Nomor pesanan dan email wajib diisi." },
      { status: 401 }
    );
  }

  const { data, error } = await sb
    .from("pesanan")
    .select(KOLOM)
    .eq("nomor", nomor)
    .ilike("email", email)
    .maybeSingle();

  if (error) {
    console.error("Supabase GET pesanan saya error:", error);
    return NextResponse.json(
      { ok: false, error: "Gagal mengambil data pesanan." },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json(
      { ok: false, error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, pesanan: [data] });
}

// POST /api/pesanan - buat pesanan baru, judul dan total dari server
export async function POST(req: Request) {
  const sb = supabaseAdmin();
  if (!sb) return belumKonfigurasi();

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }

  const nomor = teks(body.nomor ?? body.id, 64);
  const nama = teks(body.nama, 100);
  const email = teks(body.email, 150).toLowerCase();
  const eventId = Number(body.eventId ?? body.event_id);
  const jumlah = Number(body.jumlah ?? 1);

  if (
    !/^[A-Za-z0-9][A-Za-z0-9_-]{5,63}$/.test(nomor) ||
    nama.length < 3 ||
    !emailSah(email) ||
    !Number.isInteger(eventId) ||
    eventId <= 0 ||
    !Number.isInteger(jumlah) ||
    jumlah < 1 ||
    jumlah > MAKS_TIKET
  ) {
    return NextResponse.json(
      { ok: false, error: "Nomor, nama, email, event, dan jumlah wajib valid." },
      { status: 400 }
    );
  }

  const { data: event, error: galatEvent } = await sb
    .from("events")
    .select("id,judul,harga,kuota,terisi")
    .eq("id", eventId)
    .maybeSingle();

  if (galatEvent) {
    console.error("Supabase ambil event error:", galatEvent);
    return NextResponse.json({ ok: false, error: "Gagal membuat pesanan." }, { status: 500 });
  }
  if (!event) {
    return NextResponse.json({ ok: false, error: "Event tidak ditemukan." }, { status: 404 });
  }

  let terisiBaru: number | null = null;
  for (let coba = 0; coba < 3 && terisiBaru === null; coba++) {
    const { data: kini, error } = await sb
      .from("events")
      .select("kuota,terisi")
      .eq("id", eventId)
      .maybeSingle();
    if (error || !kini) break;

    const kuota = Math.max(0, Number(kini.kuota) || 0);
    const terisi = Math.max(0, Number(kini.terisi) || 0);
    if (terisi + jumlah > kuota) {
      return NextResponse.json(
        { ok: false, error: "Kuota event tidak cukup." },
        { status: 409 }
      );
    }

    const { data: diubah, error: galatUbah } = await sb
      .from("events")
      .update({ terisi: terisi + jumlah })
      .eq("id", eventId)
      .eq("terisi", terisi)
      .select("terisi");

    if (!galatUbah && diubah?.length === 1) terisiBaru = terisi + jumlah;
  }

  if (terisiBaru === null) {
    return NextResponse.json(
      { ok: false, error: "Kuota sedang berubah, coba lagi." },
      { status: 409 }
    );
  }

  const harga = Math.max(0, Number(event.harga) || 0);
  const { data, error } = await sb
    .from("pesanan")
    .insert({
      nomor,
      nama,
      email,
      event_id: eventId,
      judul: teks(event.judul, 150),
      jumlah,
      total: harga * jumlah,
    })
    .select(KOLOM)
    .single();

  if (error) {
    console.error("Supabase POST pesanan error:", error);
    await sb
      .from("events")
      .update({ terisi: terisiBaru - jumlah })
      .eq("id", eventId)
      .eq("terisi", terisiBaru);

    const bentrok = error.code === "23505";
    return NextResponse.json(
      {
        ok: false,
        error: bentrok ? "Nomor pesanan sudah dipakai." : "Gagal membuat pesanan.",
      },
      { status: bentrok ? 409 : 500 }
    );
  }

  return NextResponse.json({ ok: true, pesanan: data }, { status: 201 });
}

// DELETE /api/pesanan?nomor=xxx&email=xxx
// Admin boleh tanpa email. User wajib email yang sama dengan pesanan.
export async function DELETE(req: Request) {
  const sb = supabaseAdmin();
  if (!sb) return belumKonfigurasi();

  const { searchParams } = new URL(req.url);
  const nomor = teks(searchParams.get("nomor"), 64);
  const email = teks(searchParams.get("email"), 150).toLowerCase();
  const admin = await sudahMasukAdmin();

  if (!nomor || (!admin && !emailSah(email))) {
    return NextResponse.json(
      { ok: false, error: "Nomor pesanan dan email wajib diisi." },
      { status: 400 }
    );
  }

  let query = sb.from("pesanan").delete().eq("nomor", nomor);
  if (!admin) query = query.ilike("email", email);

  const { data: terhapus, error } = await query.select("nomor,event_id,jumlah");

  if (error) {
    console.error("Supabase DELETE pesanan error:", error);
    return NextResponse.json({ ok: false, error: "Gagal menghapus pesanan." }, { status: 500 });
  }
  if (!terhapus || terhapus.length === 0) {
    return NextResponse.json({ ok: false, error: "Pesanan tidak ditemukan." }, { status: 404 });
  }

  // Kembalikan kuota event-nya.
  const eventId = Number(terhapus[0].event_id);
  const jumlah = Math.max(0, Number(terhapus[0].jumlah) || 0);

  if (Number.isInteger(eventId) && eventId > 0 && jumlah > 0) {
    for (let coba = 0; coba < 3; coba++) {
      const { data: kini, error: galatKini } = await sb
        .from("events")
        .select("terisi")
        .eq("id", eventId)
        .maybeSingle();
      if (galatKini || !kini) break;

      const terisi = Math.max(0, Number(kini.terisi) || 0);
      const { data: diubah } = await sb
        .from("events")
        .update({ terisi: Math.max(0, terisi - jumlah) })
        .eq("id", eventId)
        .eq("terisi", terisi)
        .select("terisi");

      if (diubah?.length === 1) break;
    }
  }

  return NextResponse.json({ ok: true });
}