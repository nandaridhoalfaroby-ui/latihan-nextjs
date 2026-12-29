// app/admin/event/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { pastikanAdmin } from "@/lib/sesi";
import TombolHapus from "@/components/TombolHapus";
import { rupiah, tanggalID } from "@/data/events";

export const metadata: Metadata = { title: "Kelola Event" };
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminEvent() {
  await pastikanAdmin();

  const { data, error } = await supabaseAdmin
    .from("events")
    .select("id,judul,kategori,tanggal,lokasi,harga,kuota,terisi")
    .order("tanggal", { ascending: true });

  if (error) console.error("AdminEvent gagal:", error);
  const daftar = data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black leading-tight">Kelola Event</h1>
          <p className="mt-1 text-sm text-white/60">
            {daftar.length} event tersimpan di database.
          </p>
        </div>
        <Link
          href="/admin/event/tambah"
          className="inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-6 py-3 text-sm font-black text-white shadow-lg transition hover:scale-105"
        >
          ➕ Tambah Event
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-red-400/40 bg-red-500/15 px-5 py-4 font-bold text-red-200"
        >
          ⚠ Gagal mengambil data event dari database.
        </p>
      )}

      {daftar.length === 0 && !error ? (
        <div className="rounded-3xl border border-dashed border-white/20 bg-violet-950/60 p-10 text-center">
          <p className="text-xl font-black">Belum ada event</p>
          <p className="mt-1 text-sm text-white/60">
            Klik Tambah Event buat bikin yang pertama.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {daftar.map((e) => {
            const kuota = Math.max(0, Number(e.kuota) || 0);
            const terisi = Math.max(0, Number(e.terisi) || 0);
            const sisa = Math.max(0, kuota - terisi);
            return (
              <article
                key={e.id}
                className="rounded-3xl border border-white/10 bg-violet-950/60 p-5 shadow-lg"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="wrap-break-word text-lg font-black">
                      {e.judul || "Event tanpa judul"}
                    </p>
                    <p className="mt-1 text-sm text-white/60">
                      🏷 {e.kategori || "-"} • 📅{" "}
                      {tanggalID(String(e.tanggal ?? ""))} • 📍{" "}
                      {e.lokasi || "-"}
                    </p>
                    <p className="mt-1 text-xs text-white/40">
                      🎟 Terisi {terisi} dari {kuota}, sisa {sisa}
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-black text-amber-300">
                    {Number(e.harga) > 0 ? rupiah(Number(e.harga)) : "GRATIS"}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  <Link
                    href={`/admin/event/${e.id}/ubah`}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-white/20"
                  >
                    ✏ Ubah
                  </Link>
                  <Link
                    href={`/event/${e.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-white/20"
                  >
                    👁 Lihat
                  </Link>
                  <div className="ml-auto">
                    <TombolHapus
                      id={Number(e.id)}
                      judul={String(e.judul ?? "")}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}