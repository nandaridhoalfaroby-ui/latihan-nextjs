"use client";

// components/FormEvent.tsx
import { useActionState } from "react";
import { simpanEvent, type HasilEvent } from "@/app/admin/actions";

export type EventAwal = {
  id?: number;
  judul?: string;
  kategori?: string;
  tanggal?: string;
  lokasi?: string;
  harga?: number | null;
  kuota?: number | null;
  terisi?: number | null;
  gambar?: string | null;
  deskripsi?: string | null;
};

const KATEGORI = ["Workshop", "Musik", "Olahraga", "Bazar", "Lomba", "Seminar"];

function Galat({ teks }: { teks?: string }) {
  if (!teks) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs font-bold text-red-300">
      ⚠ {teks}
    </p>
  );
}

export default function FormEvent({ event }: { event?: EventAwal }) {
  const awal: HasilEvent = {
    pesan: "",
    galat: {},
    isi: {
      id: event?.id ? String(event.id) : "",
      judul: event?.judul ?? "",
      kategori: event?.kategori ?? "",
      tanggal: event?.tanggal ? String(event.tanggal).slice(0, 10) : "",
      lokasi: event?.lokasi ?? "",
      harga: event?.harga != null ? String(event.harga) : "",
      kuota: event?.kuota != null ? String(event.kuota) : "",
      gambar: event?.gambar ?? "",
      deskripsi: event?.deskripsi ?? "",
    },
  };

  const [hasil, kirim, sedangKirim] = useActionState(simpanEvent, awal);
  const isi = hasil.isi ?? awal.isi;
  const isUbah = !!event?.id;
  const terisi = Math.max(0, Number(event?.terisi) || 0);

  const kategoriAwal = isi.kategori ?? "";
  const pilihanKategori =
    kategoriAwal && !KATEGORI.includes(kategoriAwal)
      ? [kategoriAwal, ...KATEGORI]
      : KATEGORI;

  const galatDeskripsi = (hasil.galat as { deskripsi?: string }).deskripsi;
  const adaGalat = Object.keys(hasil.galat).length > 0;
  const kunci = `${hasil.pesan}|${JSON.stringify(isi)}`;

  const inputCls =
    "min-h-12 w-full rounded-2xl border border-white/15 bg-[#120826] px-4 py-3 text-base font-bold text-white placeholder:text-white/30 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30";
  const labelCls = "mb-1.5 block text-xs font-black tracking-wide text-white/70";

  return (
    <form
      action={kirim}
      className="w-full rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7"
      style={{ colorScheme: "dark" }}
    >
      <div className="relative -mx-6 -mt-6 mb-6 overflow-hidden rounded-t- bg-linear-to-r from-violet-600 via-pink-500 to-orange-500 p-6 sm:-mx-7 sm:-mt-7 sm:p-7">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-3xl"
          aria-hidden="true"
        />
        <span className="relative inline-flex rounded-full bg-black/30 px-3.5 py-1 text- font-black tracking-widest text-amber-200 ring-1 ring-white/20">
          {isUbah ? "✏ UBAH EVENT" : "✨ TAMBAH EVENT BARU"}
        </span>
        <h2 className="relative mt-2 wrap-break-word text-2xl font-black leading-tight text-white sm:text-3xl">
          {isUbah ? `Ubah: ${event?.judul || "Event"}` : "Buat Event Baru"}
        </h2>
        <p className="relative mt-1 text-sm text-white/80">
          {isUbah
            ? `Ubah isian di bawah, lalu simpan. Sudah terisi ${terisi} tiket, kuota tidak boleh di bawah itu.`
            : "Isi semua dengan benar, langsung tersimpan ke database."}
        </p>
      </div>

      <input type="hidden" name="id" value={isi.id ?? ""} />

      {hasil.pesan && (
        <p
          role={adaGalat ? "alert" : "status"}
          className={`mb-5 rounded-2xl px-4 py-3 text-sm font-black ${
            adaGalat
              ? "bg-red-500/15 text-red-300 ring-1 ring-red-500/30"
              : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
          }`}
        >
          {hasil.pesan}
        </p>
      )}

      <div key={kunci}>
        <label className="block">
          <span className={labelCls}>🎪 Judul Event *</span>
          <input
            name="judul"
            defaultValue={isi.judul}
            placeholder="Contoh: Workshop Desain Grafis"
            minLength={3}
            maxLength={80}
            autoComplete="off"
            className={inputCls}
            required
          />
          <Galat teks={hasil.galat.judul} />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>🏷 Kategori *</span>
            <select
              name="kategori"
              defaultValue={kategoriAwal}
              className={inputCls}
              required
            >
              <option value="" disabled>
                Pilih kategori
              </option>
              {pilihanKategori.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <Galat teks={hasil.galat.kategori} />
          </label>

          <label className="block">
            <span className={labelCls}>📅 Tanggal *</span>
            <input
              name="tanggal"
              type="date"
              defaultValue={isi.tanggal}
              className={inputCls}
              required
            />
            <Galat teks={hasil.galat.tanggal} />
          </label>
        </div>

        <label className="mt-4 block">
          <span className={labelCls}>📍 Lokasi *</span>
          <input
            name="lokasi"
            defaultValue={isi.lokasi}
            placeholder="Contoh: Aula SMK Brantas Karangkates"
            maxLength={100}
            autoComplete="off"
            className={inputCls}
            required
          />
          <Galat teks={hasil.galat.lokasi} />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelCls}>💰 Harga (Rp, 0 = Gratis) *</span>
            <input
              name="harga"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000}
              step={1}
              defaultValue={isi.harga}
              placeholder="0"
              className={inputCls}
              required
            />
            <Galat teks={hasil.galat.harga} />
          </label>

          <label className="block">
            <span className={labelCls}>🎟 Kuota (1 - 1000) *</span>
            <input
              name="kuota"
              type="number"
              inputMode="numeric"
              min={Math.max(1, terisi)}
              max={1000}
              step={1}
              defaultValue={isi.kuota}
              placeholder="100"
              className={inputCls}
              required
            />
            <Galat teks={hasil.galat.kuota} />
          </label>
        </div>

        <label className="mt-4 block">
          <span className={labelCls}>🖼 Link Gambar (boleh kosong)</span>
          <input
            name="gambar"
            type="url"
            inputMode="url"
            defaultValue={isi.gambar}
            placeholder="https://..."
            maxLength={500}
            autoComplete="off"
            className={inputCls}
          />
          <Galat teks={hasil.galat.gambar} />
        </label>

        <label className="mt-4 block">
          <span className={labelCls}>📝 Deskripsi (boleh kosong)</span>
          <textarea
            name="deskripsi"
            defaultValue={isi.deskripsi}
            rows={4}
            maxLength={1000}
            placeholder="Ceritain event-nya..."
            className={`${inputCls} resize-y`}
          />
          <Galat teks={galatDeskripsi} />
        </label>
      </div>

      <button
        type="submit"
        disabled={sedangKirim}
        className="mt-6 min-h-12 w-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-3.5 text-base font-black text-white shadow-lg transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sedangKirim ? "⏳ Menyimpan..." : isUbah ? "💾 Simpan Perubahan" : "💾 Simpan Event"}
      </button>

      <p className="mt-3 text-center text- leading-relaxed text-white/40">
        Validasi: judul 3-80 huruf • kategori dipilih dari daftar • harga 0-1jt •
        kuota 1-1000 • isian yang salah tidak hilang.
      </p>
    </form>
  );
}