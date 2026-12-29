"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  NAMA_COOKIE,
  NAMA_COOKIE_GAGAL,
  MAKS_GAGAL,
  BLOKIR_MENIT,
  buatToken,
  sandiSama,
} from "@/lib/sesi";

type Hasil = { pesan: string; sisaPercobaan?: number; diblokirSampai?: number };
type DataGagal = { gagal: number; blokirSampai: number };

function tujuanAman(dari: string): string {
  const tujuan = dari.trim();

  if (
    !tujuan.startsWith("/") ||
    tujuan.startsWith("//") ||
    tujuan.startsWith("/\\") ||
    /[\u0000-\u001F\u007F]/.test(tujuan) ||
    tujuan === "/login" ||
    tujuan.startsWith("/login?") ||
    tujuan.startsWith("/login/")
  ) {
    return "/admin";
  }

  return tujuan;
}

// Cookie gagal ditandatangani biar isinya gak bisa diedit user.
// Catatan: cookie tetap bisa DIHAPUS user, jadi ini bukan rate limit penuh.
function tandaTangan(isi: string, kunci: string): string {
  return createHmac("sha256", kunci).update(isi).digest("base64url");
}

function bacaDataGagal(nilai: string | undefined, kunci: string): DataGagal {
  const kosong: DataGagal = { gagal: 0, blokirSampai: 0 };
  if (!nilai || !kunci) return kosong;

  const titik = nilai.lastIndexOf(".");
  if (titik <= 0) return kosong;

  const isi = nilai.slice(0, titik);
  const tanda = nilai.slice(titik + 1);
  const tandaBenar = tandaTangan(isi, kunci);

  const a = Buffer.from(tanda);
  const b = Buffer.from(tandaBenar);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return kosong;

  try {
    const parsed = JSON.parse(Buffer.from(isi, "base64url").toString("utf8"));
    return {
      gagal: Math.max(0, Number(parsed.gagal) || 0),
      blokirSampai: Math.max(0, Number(parsed.blokirSampai) || 0),
    };
  } catch {
    return kosong;
  }
}

function tulisDataGagal(data: DataGagal, kunci: string): string {
  const isi = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  return `${isi}.${tandaTangan(isi, kunci)}`;
}

export async function masuk(_prev: Hasil, form: FormData): Promise<Hasil> {
  const sandi = String(form.get("sandi") || "");
  const dari = tujuanAman(String(form.get("dari") || "/admin"));
  const benar = process.env.ADMIN_PASSWORD || "";
  const store = await cookies();
  const aman = process.env.NODE_ENV === "production";

  if (!benar) {
    return { pesan: "Login admin belum dikonfigurasi di server." };
  }

  let { gagal, blokirSampai } = bacaDataGagal(
    store.get(NAMA_COOKIE_GAGAL)?.value,
    benar
  );

  const sekarang = Date.now();
  if (blokirSampai > sekarang) {
    const sisaDetik = Math.ceil((blokirSampai - sekarang) / 1000);
    return {
      pesan: `Terlalu banyak percobaan salah. Coba lagi dalam ${sisaDetik} detik.`,
      sisaPercobaan: 0,
      diblokirSampai: blokirSampai,
    };
  }

  if (blokirSampai !== 0 && blokirSampai <= sekarang) {
    gagal = 0;
    blokirSampai = 0;
  }

  const cocok = sandi.length <= 200 && sandiSama(sandi, benar);

  if (!cocok) {
    // Perlambat tebakan beruntun sedikit.
    await new Promise((r) => setTimeout(r, 500));

    gagal += 1;
    const sisa = Math.max(0, MAKS_GAGAL - gagal);
    const diblokir = gagal >= MAKS_GAGAL;

    if (diblokir) {
      blokirSampai = Date.now() + BLOKIR_MENIT * 60 * 1000;
    }

    store.set(
      NAMA_COOKIE_GAGAL,
      tulisDataGagal({ gagal, blokirSampai }, benar),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: aman,
        path: "/",
        // Cookie harus hidup selama masa blokir, bukan cuma 5 menit.
        maxAge: Math.max(60 * 5, BLOKIR_MENIT * 60),
      }
    );

    if (diblokir) {
      return {
        pesan: `Salah ${MAKS_GAGAL} kali. Login diblokir selama ${BLOKIR_MENIT} menit.`,
        sisaPercobaan: 0,
        diblokirSampai: blokirSampai,
      };
    }

    return {
      pesan: `Kata sandi salah. Sisa percobaan: ${sisa} kali lagi.`,
      sisaPercobaan: sisa,
    };
  }

  store.delete(NAMA_COOKIE_GAGAL);
  const token = buatToken(sandi);
  store.set(NAMA_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: aman,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(dari);
}

export async function keluar() {
  const store = await cookies();
  store.delete(NAMA_COOKIE);
  redirect("/login");
}