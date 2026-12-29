// app/admin/event/[id]/ubah/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import FormEvent from "@/components/FormEvent";

export const metadata: Metadata = { title: "Ubah Event" };
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function UbahEvent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) notFound();

  const { data, error } = await supabaseAdmin
    .from("events")
    .select("id,judul,kategori,tanggal,lokasi,harga,kuota,terisi,gambar,deskripsi")
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    console.error("UbahEvent ambil event gagal:", error);
    throw new Error("Gagal mengambil data event.");
  }
  if (!data) notFound();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Link
        href="/admin/event"
        className="mb-4 inline-flex min-h-11 items-center font-extrabold text-amber-400 transition hover:text-amber-300"
      >
        ← Kembali ke Daftar Event
      </Link>

      <FormEvent
        event={{
          id: Number(data.id),
          judul: String(data.judul ?? ""),
          kategori: String(data.kategori ?? ""),
          tanggal: String(data.tanggal ?? "").slice(0, 10),
          lokasi: String(data.lokasi ?? ""),
          harga: Number(data.harga ?? 0),
          kuota: Number(data.kuota ?? 0),
          terisi: Number(data.terisi ?? 0),
          gambar: String(data.gambar ?? ""),
          deskripsi: String(data.deskripsi ?? ""),
        }}
      />
    </div>
  );
}