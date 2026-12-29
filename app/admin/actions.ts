"use server";

// app/admin/actions.ts
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { pastikanAdmin } from "@/lib/sesi";

export type HasilEvent = {
  pesan: string;
  galat: Partial<
    Record<
      | "judul"
      | "kategori"
      | "tanggal"
      | "lokasi"
      | "harga"
      | "kuota"
      | "terisi"
      | "gambar"
      | "deskripsi",
      string
    >
  >;
  isi: Record<string, string>;
};

const KATEGORI_SAH = ["Workshop", "Olahraga", "Musik", "Bazar", "Lomba", "Seminar"];

function segarkan(id?: number) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/event");
  revalidatePath("/event");
  revalidatePath("/katalog");
  if (id) revalidatePath(`/event/${id}`);
}

function idSah(teks: string): number | null | "baru" {
  if (!teks) return "baru";
  const n = Number(teks);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function tanggalSah(teks: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(teks)) return false;
  const d = new Date(`${teks}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === teks;
}

function gambarSah(teks: string): boolean {
  if (!teks) return true;
  try {
    const u = new URL(teks);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export async function simpanEvent(
  sebelum: HasilEvent,
  formData: FormData
): Promise<HasilEvent> {
  await pastikanAdmin();

  const isian = {
    id: String(formData.get("id") ?? "").trim(),
    judul: String(formData.get("judul") ?? "").trim(),
    kategori: String(formData.get("kategori") ?? "").trim(),
    tanggal: String(formData.get("tanggal") ?? "").trim(),
    lokasi: String(formData.get("lokasi") ?? "").trim(),
    harga: String(formData.get("harga") ?? "").trim(),
    kuota: String(formData.get("kuota") ?? "").trim(),
    gambar: String(formData.get("gambar") ?? "").trim(),
    deskripsi: String(formData.get("deskripsi") ?? "").trim(),
  };

  const galat: HasilEvent["galat"] = {};

  if (isian.judul.length < 3 || isian.judul.length > 80) {
    galat.judul = "Judul 3 sampai 80 huruf.";
  }
  if (!KATEGORI_SAH.includes(isian.kategori)) {
    galat.kategori = `Pilih salah satu: ${KATEGORI_SAH.join(", ")}.`;
  }
  if (!tanggalSah(isian.tanggal)) {
    galat.tanggal = "Tanggal tidak valid.";
  }
  if (isian.lokasi.length < 2 || isian.lokasi.length > 120) {
    galat.lokasi = "Lokasi 2 sampai 120 huruf.";
  }
  if (isian.gambar.length > 1000 || !gambarSah(isian.gambar)) {
    galat.gambar = "Alamat gambar harus diawali http:// atau https://";
  }
  if (isian.deskripsi.length > 1000) {
    galat.deskripsi = "Deskripsi maksimal 1000 huruf.";
  }

  const harga = /^\d+$/.test(isian.harga) ? Number(isian.harga) : NaN;
  if (!Number.isInteger(harga) || harga > 1_000_000) {
    galat.harga = "Harga 0 sampai 1.000.000 (bilangan bulat, tanpa titik).";
  }

  const kuota = /^\d+$/.test(isian.kuota) ? Number(isian.kuota) : NaN;
  if (!Number.isInteger(kuota) || kuota < 1 || kuota > 1000) {
    galat.kuota = "Kuota 1 sampai 1000 (bilangan bulat).";
  }

  if (Object.keys(galat).length > 0) {
    return { pesan: "Periksa lagi isian yang merah.", galat, isi: isian };
  }

  const id = idSah(isian.id);
  if (id === null) {
    return { pesan: "Event tidak ditemukan.", galat: {}, isi: isian };
  }

  if (id !== "baru") {
    const { data, error } = await supabaseAdmin
      .from("events")
      .select("terisi")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("simpanEvent cek event gagal:", error);
      return { pesan: "Gagal memeriksa event. Coba lagi.", galat: {}, isi: isian };
    }
    if (!data) {
      return { pesan: "Event tidak ditemukan.", galat: {}, isi: isian };
    }
    const terisi = Math.max(0, Number(data.terisi) || 0);
    if (kuota < terisi) {
      return {
        pesan: `Kuota tidak boleh di bawah tiket terisi (${terisi}).`,
        galat: { kuota: `Minimal ${terisi}.` },
        isi: isian,
      };
    }
  }

  const baris = {
    judul: isian.judul,
    kategori: isian.kategori,
    tanggal: isian.tanggal,
    lokasi: isian.lokasi,
    harga,
    kuota,
    gambar: isian.gambar || null,
    deskripsi: isian.deskripsi || null,
  };

  const hasil =
    id === "baru"
      ? await supabaseAdmin
          .from("events")
          .insert({ ...baris, terisi: 0 })
          .select("id")
      : await supabaseAdmin.from("events").update(baris).eq("id", id).select("id");

  if (hasil.error) {
    console.error("simpanEvent gagal:", hasil.error);
    return { pesan: "Gagal menyimpan. Coba lagi.", galat: {}, isi: isian };
  }
  if (!hasil.data || hasil.data.length === 0) {
    return { pesan: "Event tidak ditemukan.", galat: {}, isi: isian };
  }

  segarkan(id === "baru" ? Number(hasil.data[0].id) : id);
  redirect(
    "/admin/event?pesan=" +
      encodeURIComponent(id === "baru" ? "Event ditambahkan." : "Perubahan disimpan.")
  );
}

export async function hapusEvent(formData: FormData) {
  await pastikanAdmin();

  const id = idSah(String(formData.get("id") ?? "").trim());
  if (id === null || id === "baru") {
    redirect("/admin/event?galat=" + encodeURIComponent("Event tidak ditemukan."));
  }

  const { data, error } = await supabaseAdmin
    .from("events")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("hapusEvent gagal:", error);
    const pesan =
      error.code === "23503"
        ? "Event ini sudah punya pesanan, jadi tidak bisa dihapus."
        : "Gagal menghapus. Coba lagi.";
    redirect("/admin/event?galat=" + encodeURIComponent(pesan));
  }

  if (!data || data.length === 0) {
    redirect("/admin/event?galat=" + encodeURIComponent("Event tidak ditemukan."));
  }

  segarkan(id);
  redirect("/admin/event?pesan=" + encodeURIComponent("Event dihapus."));
}