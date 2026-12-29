import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NAMA_COOKIE, tokenSah } from "@/lib/sesi";
import FormMasuk from "@/components/FormMasuk";

export const metadata: Metadata = { title: "Masuk Admin • EventKu" };

function tujuanAman(dari: string | string[] | undefined): string {
  if (typeof dari !== "string") return "/admin";

  const tujuan = dari.trim();

  // Cuma path internal: /admin, /admin/event, dst.
  // Tolak https://..., //situs-lain.com, /\situs-lain.com,
  // dan karakter kontrol yang bisa dipakai nyelundupin redirect.
  if (
    !tujuan.startsWith("/") ||
    tujuan.startsWith("//") ||
    tujuan.startsWith("/\\") ||
    /[\u0000-\u001F\u007F]/.test(tujuan)
  ) {
    return "/admin";
  }

  // Jangan balik ke halaman login, nanti muter-muter.
  if (tujuan === "/login" || tujuan.startsWith("/login?") || tujuan.startsWith("/login/")) {
    return "/admin";
  }

  return tujuan;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ dari?: string | string[] }>;
}) {
  const { dari } = await searchParams;

  // Sudah masuk? Tidak perlu melihat formulir lagi, langsung mental ke /admin
  if (await tokenSah((await cookies()).get(NAMA_COOKIE)?.value)) {
    redirect("/admin");
  }

  return <FormMasuk dari={tujuanAman(dari)} />;
}