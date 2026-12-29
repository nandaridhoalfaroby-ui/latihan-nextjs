// data/pesanan.ts
export type Pesanan = {
  nomor: string;
  event_id: number;
  judul: string | null;
  nama: string;
  email: string;
  jumlah: number;
  total: number;
  created_at: string | null;
  events: { judul: string } | null;
};

export function judulPesanan(p: Pesanan): string {
  return p.judul || p.events?.judul || "Event";
}

export function tanggalPesanan(p: Pesanan): string {
  if (!p.created_at) return "-";
  const t = new Date(p.created_at);
  if (Number.isNaN(t.getTime())) return "-";
  return t.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}