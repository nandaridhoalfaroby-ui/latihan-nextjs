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

const KATEGORI_SAH = ["Workshop", "Olahraga", "Musik", "Bazar", "Lomba", "Seminar"];

function Galat({ id, teks }: { id: string; teks?: string }) {
  if (!teks) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-bold text-red-300">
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
      kategori: event?.kategori ?? "Workshop",
      tanggal: event?.tanggal ? String(event.tanggal).slice(0, 10) : "",
      lokasi: event?.lokasi ?? "",
      harga: event?.harga != null ? String(event.harga) : "0",
      kuota: event?.kuota != null ? String(event.kuota) : "50",
      gambar: event?.gambar ?? "",
      deskripsi: event?.deskripsi ?? "",
    },
  };

  const [hasil, kirim, sedangKirim] = useActionState(simpanEvent, awal);
  const isi = hasil.isi ?? awal.isi;
  const isUbah = !!event?.id;
  const adaGalat = Object.keys(hasil.galat).length > 0;

  // Kategori lama yang di luar daftar tetap ditampilkan,
  // biar admin sadar dan menggantinya, bukan diam-diam berubah.
  const pilihanKategori = KATEGORI_SAH.includes(isi.kategori)
    ? KATEGORI_SAH
    : [isi.kategori, ...KATEGORI_SAH].filter(Boolean);

  const inputCls =
    "min-h-12 w-full rounded-2xl border border-white/15 bg-[#120826] px-4 py-3 text-sm font-bold text-white placeholder:text-white/30 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 aria-invalid:border-red-400 aria-invalid:ring-2 aria-invalid:ring-red-400/30";
  const labelCls = "mb-1.5 block text-xs font-black tracking-wide text-white/70";

  return (
    <form
      action={kirim}
      className="w-full overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 shadow-xl"
      style={{ colorScheme: "dark" }}
    >
      <div className="relative overflow-hidden bg-linear-to-r from-violet-600 via-pink-500 to-orange-500 p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative">
          <span className="inline-flex rounded-full bg-black/30 px-3.5 py-1 text- font-black tracking-widest text-amber-200 ring-1 ring-white/20">
            {isUbah ? "✏ UBAH EVENT" : "✨ TAMBAH EVENT BARU"}
          </span>
          <h2 className="mt-2 wrap-break-word text-2xl font-black leading-tight text-white">
            {isUbah ? `Ubah: ${event?.judul || "Event"}` : "Buat Event Baru"}
          </h2>
          <p className="mt-1 text-sm text-white/80">
            {isUbah
              ? "Ubah isian di bawah, lalu simpan."
              : "Isi semua dengan benar, langsung tersimpan ke database."}
          </p>
          {isUbah && event?.terisi != null && (
            <p className="mt-2 inline-flex rounded-full bg-black/30 px-3 py-1 text-xs font-black text-white ring-1 ring-white/20">
              🎟 Sudah terisi {Math.max(0, Number(event.terisi) || 0)} tiket
            </p>
          )}
        </div>
      </div>

      <fieldset disabled={sedangKirim} className="p-6 sm:p-7">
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

        <label className="block" htmlFor="judul">
          <span className={labelCls}>🎪 Judul Event *</span>
          <input
            id="judul"
            name="judul"
            defaultValue={isi.judul}
            placeholder="Workshop React Dasar"
            minLength={3}
            maxLength={80}
            required
            aria-invalid={!!hasil.galat.judul}
            aria-describedby={hasil.galat.judul ? "galat-judul" : undefined}
            className={inputCls}
          />
          <Galat id="galat-judul" teks={hasil.galat.judul} />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block" htmlFor="kategori">
            <span className={labelCls}>🏷 Kategori *</span>
            <select
              id="kategori"
              name="kategori"
              defaultValue={isi.kategori}
              required
              aria-invalid={!!hasil.galat.kategori}
              aria-describedby={hasil.galat.kategori ? "galat-kategori" : undefined}
              className={inputCls}
            >
              {pilihanKategori.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <Galat id="galat-kategori" teks={hasil.galat.kategori} />
          </label>

          <label className="block" htmlFor="tanggal">
            <span className={labelCls}>📅 Tanggal *</span>
            <input
              id="tanggal"
              name="tanggal"
              type="date"
              defaultValue={isi.tanggal}
              required
              aria-invalid={!!hasil.galat.tanggal}
              aria-describedby={hasil.galat.tanggal ? "galat-tanggal" : undefined}
              className={inputCls}
            />
            <Galat id="galat-tanggal" teks={hasil.galat.tanggal} />
          </label>
        </div>

        <label className="mt-4 block" htmlFor="lokasi">
          <span className={labelCls}>📍 Lokasi *</span>
          <input
            id="lokasi"
            name="lokasi"
            defaultValue={isi.lokasi}
            placeholder="Lab Komputer"
            minLength={2}
            maxLength={120}
            required
            aria-invalid={!!hasil.galat.lokasi}
            aria-describedby={hasil.galat.lokasi ? "galat-lokasi" : undefined}
            className={inputCls}
          />
          <Galat id="galat-lokasi" teks={hasil.galat.lokasi} />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block" htmlFor="harga">
            <span className={labelCls}>💰 Harga (Rp, 0 = Gratis) *</span>
            <input
              id="harga"
              name="harga"
              type="number"
              inputMode="numeric"
              min={0}
              max={1000000}
              step={1}
              defaultValue={isi.harga}
              required
              aria-invalid={!!hasil.galat.harga}
              aria-describedby={hasil.galat.harga ? "galat-harga" : undefined}
              className={inputCls}
            />
            <Galat id="galat-harga" teks={hasil.galat.harga} />
          </label>

          <label className="block" htmlFor="kuota">
            <span className={labelCls}>🎟 Kuota (1 - 1000) *</span>
            <input
              id="kuota"
              name="kuota"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000}
              step={1}
              defaultValue={isi.kuota}
              required
              aria-invalid={!!hasil.galat.kuota}
              aria-describedby={hasil.galat.kuota ? "galat-kuota" : undefined}
              className={inputCls}
            />
            <Galat id="galat-kuota" teks={hasil.galat.kuota} />
          </label>
        </div>

        <label className="mt-4 block" htmlFor="gambar">
          <span className={labelCls}>🖼 Link Gambar (boleh kosong)</span>
          <input
            id="gambar"
            name="gambar"
            type="url"
            inputMode="url"
            maxLength={1000}
            defaultValue={isi.gambar}
            placeholder="https://…"
            aria-invalid={!!hasil.galat.gambar}
            aria-describedby={hasil.galat.gambar ? "galat-gambar" : undefined}
            className={inputCls}
          />
          <Galat id="galat-gambar" teks={hasil.galat.gambar} />
        </label>

        <label className="mt-4 block" htmlFor="deskripsi">
          <span className={labelCls}>📝 Deskripsi (boleh kosong)</span>
          <textarea
            id="deskripsi"
            name="deskripsi"
            defaultValue={isi.deskripsi}
            rows={3}
            maxLength={3000}
            placeholder="Ceritain event-nya…"
            className={`${inputCls} resize-y`}
          />
        </label>

        <button
          type="submit"
          className="mt-6 min-h-12 w-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-3.5 text-sm font-black text-white shadow-lg transition hover:scale-[1.01] disabled:cursor-wait disabled:opacity-50"
        >
          {sedangKirim ? "⏳ Menyimpan…" : isUbah ? "💾 Simpan Perubahan" : "💾 Simpan Event"}
        </button>
        <p className="mt-3 text-center text-xs text-white/40">
          Judul 3-80 huruf • harga 0-1jt • kuota 1-1000
        </p>
      </fieldset>
    </form>
  );
}