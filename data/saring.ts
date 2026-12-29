// data/saring.ts
import { sisaTiket, type Event } from "@/data/events";

export const PER_HALAMAN = 6;

export type Urutan = "tanggal" | "harga" | "mahal" | "nama";

export type Saringan = {
  cari: string;
  kategori: string;
  urut: Urutan;
  sisa: boolean;
  max: number | null;
  hal: number;
};

type IsiURL = { [kunci: string]: string | string[] | undefined };

const URUTAN_SAH: Urutan[] = ["tanggal", "harga", "mahal", "nama"];

export function bacaSaringan(isi: IsiURL): Saringan {
  const teks = (kunci: string) => {
    const nilai = isi[kunci];
    return typeof nilai === "string" ? nilai.trim() : "";
  };

  const maxTeks = teks("max");
  const max = Number(maxTeks);
  const hal = Number(teks("hal"));
  const urut = teks("urut") as Urutan;

  return {
    cari: teks("cari").slice(0, 80),
    kategori: teks("kategori").slice(0, 30) || "Semua",
    urut: URUTAN_SAH.includes(urut) ? urut : "tanggal",
    sisa: teks("sisa") === "1",
    max:
      maxTeks !== "" && Number.isFinite(max) && max >= 0
        ? Math.min(1_000_000, Math.round(max))
        : null,
    hal: Number.isInteger(hal) && hal > 1 ? Math.min(hal, 10_000) : 1,
  };
}

export function saringEvents(events: Event[], s: Saringan): Event[] {
  const kata = s.cari.trim().toLowerCase();
  const kategori = s.kategori.trim().toLowerCase();

  const hasil = (Array.isArray(events) ? events : []).filter((e) => {
    const cocokKata =
      !kata ||
      (e.judul ?? "").toLowerCase().includes(kata) ||
      (e.lokasi ?? "").toLowerCase().includes(kata) ||
      (e.kategori ?? "").toLowerCase().includes(kata);

    const cocokKategori =
      kategori === "semua" ||
      (e.kategori ?? "").trim().toLowerCase() === kategori;

    const cocokSisa = !s.sisa || sisaTiket(e) > 0;
    const cocokHarga = s.max === null || (Number(e.harga) || 0) <= s.max;

    return cocokKata && cocokKategori && cocokSisa && cocokHarga;
  });

  const harga = (e: Event) => Math.max(0, Number(e.harga) || 0);
  const tanggal = (e: Event) => String(e.tanggal ?? "").slice(0, 10);

  return [...hasil].sort((a, b) => {
    let beda = 0;
    if (s.urut === "harga") beda = harga(a) - harga(b);
    else if (s.urut === "mahal") beda = harga(b) - harga(a);
    else if (s.urut === "nama") {
      beda = (a.judul ?? "").localeCompare(b.judul ?? "", "id");
    } else {
      beda = tanggal(a).localeCompare(tanggal(b));
    }
    // Penentu akhir biar urutannya tidak berubah-ubah tiap render.
    return beda !== 0 ? beda : Number(a.id) - Number(b.id);
  });
}

export function alamatKatalog(s: Saringan, hal: number): string {
  const q = new URLSearchParams();
  if (s.cari) q.set("cari", s.cari);
  if (s.kategori && s.kategori !== "Semua") q.set("kategori", s.kategori);
  if (s.urut !== "tanggal") q.set("urut", s.urut);
  if (s.sisa) q.set("sisa", "1");
  if (s.max !== null) q.set("max", String(s.max));
  if (Number.isInteger(hal) && hal > 1) q.set("hal", String(hal));
  const teks = q.toString();
  return teks ? `/event?${teks}` : "/event";
}

export function potongHalaman<T>(items: T[], hal: number) {
  const daftar = Array.isArray(items) ? items : [];
  const totalHal = Math.max(1, Math.ceil(daftar.length / PER_HALAMAN));
  const halAman = Math.min(
    Math.max(1, Number.isInteger(hal) ? hal : 1),
    totalHal
  );
  const mulai = (halAman - 1) * PER_HALAMAN;
  return {
    items: daftar.slice(mulai, mulai + PER_HALAMAN),
    totalHal,
    hal: halAman,
    total: daftar.length,
  };
}