import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

export const NAMA_COOKIE = "eventku-admin";
export const NAMA_COOKIE_GAGAL = "eventku-login-gagal";
export const MAKS_GAGAL = 5;
export const BLOKIR_MENIT = 1;

function rahasia() {
  const s = process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD belum diset di env");
  return s;
}

export function buatToken(sandi: string) {
  return createHmac("sha256", rahasia()).update(sandi).digest("hex");
}

export function sandiSama(input: string, benar: string) {
  const a = Buffer.from(input);
  const b = Buffer.from(benar);
  if (a.length !== b.length) {
    const dummy = Buffer.alloc(a.length, 0);
    try { timingSafeEqual(a, dummy); } catch {}
    return false;
  }
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function tokenSah(token?: string | null) {
  if (!token) return false;
  try {
    const benar = buatToken(rahasia());
    const a = Buffer.from(token);
    const b = Buffer.from(benar);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function pastikanAdmin() {
  const token = (await cookies()).get(NAMA_COOKIE)?.value;
  if (!(await tokenSah(token))) {
    redirect("/login?dari=/admin");
  }
}