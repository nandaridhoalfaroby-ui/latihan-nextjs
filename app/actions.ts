"use server";

// app/actions.ts
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";

export type HasilPesan = {
  berhasil: boolean;
  pesan: string;
  galat: { nama?: string; email?: string; jumlah?: string };
  isian: { nama: string; email: string; jumlah: string };
  nomor?: string;
};

const MAKS_TIKET = 5;

function supabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function segarkan(eventId?: number) {
  revalidatePath("/");
  revalidatePath("/event");
  revalidatePath("/katalog");
  revalidatePath("/pesanan");
  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  if (eventId) revalidatePath(`/event/${eventId}`);
}

export async function pesanTiket(
  prev: HasilPesan,
  formData: FormData
): Promise<HasilPesan> {
  const eventId = Number(formData.get("eventId"));
  const nama = String(formData.get("nama") ?? "").trim().slice(0, 100);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 150);
  const jumlahStr = String(formData.get("jumlah") ?? "1").trim();
  const jumlah = /^\d+$/.test(jumlahStr) ? Number(jumlahStr) : NaN;
  const isian = { nama, email, jumlah: jumlahStr };

  const galat: HasilPesan["galat"] = {};
  if (nama.length < 3) galat.nama = "Nama minimal 3 huruf.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    galat.email = "Format email tidak valid.";
  }
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > MAKS_TIKET) {
    galat.jumlah = `Jumlah tiket 1 - ${MAKS_TIKET}.`;
  }
  if (Object.keys(galat).length > 0) {
    return { berhasil: false, pesan: "Cek lagi form-nya, masih ada yang salah.", galat, isian };
  }
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return { berhasil: false, pesan: "Event tidak ditemukan.", galat: {}, isian };
  }

  const sb = supabaseAdmin();
  if (!sb) {
    console.error("SUPABASE_SECRET_KEY belum ada");
    return { berhasil: false, pesan: "Server belum dikonfigurasi.", galat: {}, isian };
  }

  const { data: event, error: galatEvent } = await sb
    .from("events")
    .select("id,judul,harga,kuota,terisi")
    .eq("id", eventId)
    .maybeSingle();

  if (galatEvent) {
    console.error("pesanTiket ambil event gagal:", galatEvent);
    return { berhasil: false, pesan: "Gagal memproses pesanan. Coba lagi.", galat: {}, isian };
  }
  if (!event) {
    return { berhasil: false, pesan: "Event tidak ditemukan.", galat: {}, isian };
  }

  // Rebut kuota dulu, dengan syarat angka terisi belum berubah.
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
    const sisa = Math.max(0, kuota - terisi);

    if (jumlah > sisa) {
      return {
        berhasil: false,
        pesan: sisa === 0 ? "Tiket event ini sudah habis." : `Sisa kuota tinggal ${sisa} tiket.`,
        galat: { jumlah: `Sisa kuota tinggal ${sisa} tiket.` },
        isian,
      };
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
    return {
      berhasil: false,
      pesan: "Kuota sedang berubah, coba lagi sebentar.",
      galat: {},
      isian,
    };
  }

  const nomor = `EVK-${randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`;
  const harga = Math.max(0, Number(event.harga) || 0);

  const { error: galatSimpan } = await sb.from("pesanan").insert({
    nomor,
    nama,
    email,
    event_id: eventId,
    judul: String(event.judul ?? "").slice(0, 150),
    jumlah,
    total: harga * jumlah,
  });

  if (galatSimpan) {
    console.error("pesanTiket simpan gagal:", galatSimpan);
    await sb
      .from("events")
      .update({ terisi: terisiBaru - jumlah })
      .eq("id", eventId)
      .eq("terisi", terisiBaru);
    return { berhasil: false, pesan: "Gagal menyimpan pesanan. Coba lagi.", galat: {}, isian };
  }

  const jar = await cookies();
  jar.set("namaSaya", nama, {
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  segarkan(eventId);
  return {
    berhasil: true,
    pesan: `Berhasil! ${jumlah} tiket ${event.judul} sudah tersimpan. Nomor pesanan ${nomor}.`,
    galat: {},
    isian: { nama, email, jumlah: "1" },
    nomor,
  };
}

export async function batalkanPesanan(formData: FormData) {
  const nomor = String(formData.get("nomor") ?? "").trim().slice(0, 64);
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 150);
  if (!nomor) return;

  const sb = supabaseAdmin();
  if (!sb) {
    console.error("SUPABASE_SECRET_KEY belum ada");
    return;
  }

  const admin = tokenSah((await cookies()).get(NAMA_COOKIE)?.value);
  if (!admin && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

  // event_id dan jumlah dibaca dari baris pesanan, bukan dari form.
  let query = sb.from("pesanan").delete().eq("nomor", nomor);
  if (!admin) query = query.ilike("email", email);

  const { data: terhapus, error } = await query.select("nomor,event_id,jumlah");

  if (error) {
    console.error("batalkanPesanan gagal:", error);
    return;
  }
  if (!terhapus || terhapus.length === 0) return;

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

  segarkan(eventId);
}