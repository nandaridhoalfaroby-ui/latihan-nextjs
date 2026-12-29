// data/ambil.ts
import { supabase } from "@/lib/supabase";
import type { Event } from "./events";

const KOLOM =
  "id,judul,kategori,tanggal,lokasi,harga,kuota,terisi,gambar,deskripsi";

function rapikan(row: Record<string, unknown>): Event {
  return {
    ...row,
    id: Number(row.id),
    judul: String(row.judul ?? ""),
    kategori: String(row.kategori ?? "Event"),
    tanggal: String(row.tanggal ?? "").slice(0, 10),
    lokasi: String(row.lokasi ?? ""),
    harga: Math.max(0, Number(row.harga) || 0),
    kuota: Math.max(0, Number(row.kuota) || 0),
    terisi: Math.max(0, Number(row.terisi) || 0),
    gambar: typeof row.gambar === "string" && row.gambar ? row.gambar : null,
    deskripsi:
      typeof row.deskripsi === "string" && row.deskripsi
        ? row.deskripsi
        : null,
  } as Event;
}

export async function ambilEvents(): Promise<Event[]> {
  const { data, error } = await supabase
    .from("events")
    .select(KOLOM)
    .order("tanggal", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    console.error("ambilEvents gagal:", error.message);
    return [];
  }
  return (data ?? []).map((row) => rapikan(row as Record<string, unknown>));
}

export async function ambilEvent(id: number): Promise<Event | null> {
  if (!Number.isInteger(id) || id <= 0) return null;

  const { data, error } = await supabase
    .from("events")
    .select(KOLOM)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(`ambilEvent(${id}) gagal:`, error.message);
    return null;
  }
  return data ? rapikan(data as Record<string, unknown>) : null;
}

export async function ambilEventTerkait(
  id: number,
  kategori: string
): Promise<Event[]> {
  const kat = String(kategori ?? "").trim();
  if (!Number.isInteger(id) || id <= 0 || !kat) return [];

  const { data, error } = await supabase
    .from("events")
    .select(KOLOM)
    .ilike("kategori", kat)
    .neq("id", id)
    .order("tanggal", { ascending: true })
    .order("id", { ascending: true })
    .limit(3);

  if (error) {
    console.error("ambilEventTerkait gagal:", error.message);
    return [];
  }
  return (data ?? []).map((row) => rapikan(row as Record<string, unknown>));
}