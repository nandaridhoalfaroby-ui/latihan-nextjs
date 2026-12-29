// app/api/pesanan/sync/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAKS_ITEM = 20;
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

function teks(nilai: unknown, maks: number): string {
  return String(nilai ?? "").trim().slice(0, maks);
}

function emailSah(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  const sb = supabaseAdmin();
  if (!sb) {
    console.error("SUPABASE_SECRET_KEY belum ada");
    return NextResponse.json(
      { ok: false, error: "Server belum dikonfigurasi." },
      { status: 500 }
    );
  }

  const body = await req.json().catch(() => null);
  const list = Array.isArray(body)
    ? body
    : Array.isArray(body?.pesanan)
      ? body.pesanan
      : null;

  if (!list) {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }
  if (list.length === 0) return NextResponse.json({ ok: true, inserted: 0, total: 0 });
  if (list.length > MAKS_ITEM) {
    return NextResponse.json(
      { ok: false, error: `Sekali sync maksimal ${MAKS_ITEM} pesanan.` },
      { status: 400 }
    );
  }

  let inserted = 0;
  let duplikat = 0;
  const gagal: string[] = [];

  for (const item of list) {
    const nomor = teks(item?.nomor ?? item?.id, 64);
    const nama = teks(item?.nama ?? item?.namaPemesan, 100);
    const email = teks(item?.email, 150).toLowerCase();
    const eventId = Number(item?.eventId ?? item?.event_id ?? item?.eventID);
    const jumlah = Number(item?.jumlah ?? item?.jumlahTiket ?? 1);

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
      gagal.push(nomor || "(tanpa nomor)");
      continue;
    }

    // Nomor yang sudah ada tidak pernah ditimpa.
    const { data: lama, error: galatLama } = await sb
      .from("pesanan")
      .select("nomor,email,event_id,jumlah")
      .eq("nomor", nomor)
      .maybeSingle();

    if (galatLama) {
      console.error("Sync cek pesanan gagal:", galatLama);
      gagal.push(nomor);
      continue;
    }
    if (lama) {
      const sama =
        String(lama.email).toLowerCase() === email &&
        Number(lama.event_id) === eventId &&
        Number(lama.jumlah) === jumlah;
      if (sama) duplikat++;
      else gagal.push(nomor);
      continue;
    }

    const { data: event, error: galatEvent } = await sb
      .from("events")
      .select("id,judul,harga,kuota,terisi")
      .eq("id", eventId)
      .maybeSingle();

    if (galatEvent || !event) {
      if (galatEvent) console.error("Sync ambil event gagal:", galatEvent);
      gagal.push(nomor);
      continue;
    }

    // Naikkan terisi hanya kalau angkanya belum berubah sejak dibaca.
    // Kalau ada yang pesan di detik yang sama, ulangi bacaannya.
    let terisiBaru: number | null = null;
    for (let coba = 0; coba < 3 && terisiBaru === null; coba++) {
      const { data: kini, error: galatKini } = await sb
        .from("events")
        .select("kuota,terisi")
        .eq("id", eventId)
        .maybeSingle();

      if (galatKini || !kini) break;

      const kuota = Math.max(0, Number(kini.kuota) || 0);
      const terisi = Math.max(0, Number(kini.terisi) || 0);
      if (terisi + jumlah > kuota) break;

      const { data: diubah, error: galatUbah } = await sb
        .from("events")
        .update({ terisi: terisi + jumlah })
        .eq("id", eventId)
        .eq("terisi", terisi)
        .select("terisi");

      if (!galatUbah && diubah && diubah.length === 1) {
        terisiBaru = terisi + jumlah;
      }
    }

    if (terisiBaru === null) {
      gagal.push(nomor);
      continue;
    }

    const harga = Math.max(0, Number(event.harga) || 0);
    const { error: galatSimpan } = await sb.from("pesanan").insert({
      nomor,
      nama,
      email,
      event_id: eventId,
      judul: teks(event.judul, 150),
      jumlah,
      total: harga * jumlah,
    });

    if (galatSimpan) {
      console.error("Sync simpan pesanan gagal:", galatSimpan);
      // Kembalikan kuota yang tadi sudah dinaikkan.
      await sb
        .from("events")
        .update({ terisi: terisiBaru - jumlah })
        .eq("id", eventId)
        .eq("terisi", terisiBaru);
      gagal.push(nomor);
      continue;
    }

    inserted++;
  }

  const ok = gagal.length === 0;
  return NextResponse.json(
    { ok, inserted, duplikat, gagal, total: list.length },
    { status: ok ? 200 : inserted + duplikat > 0 ? 207 : 400 }
  );
}