// data/events.ts
export type Event = {
  id: number;
  judul: string;
  kategori: string;
  tanggal: string;
  lokasi: string;
  deskripsi?: string | null;
  harga: number;
  kuota: number;
  terisi: number;
  gambar?: string | null;
};

export const KATEGORI_EVENT = [
  "Workshop",
  "Musik",
  "Olahraga",
  "Bazar",
  "Lomba",
  "Seminar",
] as const;

export type KategoriEvent = (typeof KATEGORI_EVENT)[number];

export function rupiah(n: number): string {
  const nilai = Math.round(Number(n) || 0);
  if (nilai <= 0) return "Gratis";
  return "Rp " + nilai.toLocaleString("id-ID");
}

export function tanggalID(iso: string): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function tanggalSingkat(iso: string): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
}

export function sisaTiket(event: Pick<Event, "kuota" | "terisi">): number {
  const kuota = Math.max(0, Number(event.kuota) || 0);
  const terisi = Math.max(0, Number(event.terisi) || 0);
  return Math.max(0, kuota - terisi);
}

export function persenTerisi(event: Pick<Event, "kuota" | "terisi">): number {
  const kuota = Math.max(0, Number(event.kuota) || 0);
  if (kuota === 0) return 0;
  const terisi = Math.max(0, Number(event.terisi) || 0);
  return Math.min(100, Math.round((terisi / kuota) * 100));
}