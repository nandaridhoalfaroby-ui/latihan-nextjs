// app/admin/event/[id]/ubah/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import FormEvent from "@/components/FormEvent";

export const metadata: Metadata = { title: "Ubah Event" };
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Ubah({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) notFound();

  const { data: event, error } = await supabaseAdmin
    .from("events")
    .select("id,judul,kategori,tanggal,lokasi,harga,kuota,terisi,gambar,deskripsi")
    .eq("id", eventId)
    .maybeSingle();

  if (error) {
    console.error("Ubah event ambil data gagal:", error);
    throw new Error("Gagal mengambil data event.");
  }
  if (!event) notFound();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Link
        href="/admin/event"
        className="mb-4 inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-black transition hover:bg-white hover:text-zinc-900"
      >
        ← Kembali ke Event
      </Link>
      <FormEvent event={event} />
    </div>
  );
}