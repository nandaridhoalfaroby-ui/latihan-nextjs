"use client";

// components/FormPesan.tsx
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { pesanTiket, type HasilPesan } from "@/app/actions";
import { rupiah, type Event } from "@/data/events";

const AWAL: HasilPesan = {
  berhasil: false,
  pesan: "",
  galat: {},
  isian: { nama: "", email: "", jumlah: "1" },
};

const MAKS_TIKET = 5;

export default function FormPesan({ event }: { event: Event }) {
  const [hasil, jalankan, lagiLoading] = useActionState(pesanTiket, AWAL);

  const kuota = Math.max(0, Number(event.kuota) || 0);
  const terisi = Math.max(0, Number(event.terisi) || 0);
  const sisa = Math.max(0, kuota - terisi);
  const habis = sisa === 0;
  const maks = Math.max(1, Math.min(MAKS_TIKET, sisa));
  const harga = Math.max(0, Number(event.harga) || 0);

  const [jumlah, setJumlah] = useState(1);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [sudahPesan, setSudahPesan] = useState(false);

  // Samakan tampilan dengan isian yang dikirim balik server.
  useEffect(() => {
    if (!hasil.pesan) return;
    setNama(hasil.isian.nama);
    setEmail(hasil.isian.email);
    const n = Number(hasil.isian.jumlah);
    setJumlah(Number.isInteger(n) ? Math.min(maks, Math.max(1, n)) : 1);
    if (hasil.berhasil) setSudahPesan(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasil]);

  const jumlahAman = Math.min(maks, Math.max(1, jumlah));
  const total = harga * jumlahAman;
  const terkunci = habis || lagiLoading || sudahPesan;

  const inputClass =
    "mt-2 min-h-12 w-full rounded-full border border-white/15 bg-[#2A1B52] px-5 py-3.5 text-base font-semibold text-white shadow-[inset_0_0_0_1000px_#2A1B52] outline-none transition placeholder:text-white/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 disabled:opacity-50 [-webkit-text-fill-color:white]";

  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-500/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-start gap-4">
          <div
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-3xl shadow-lg"
            aria-hidden="true"
          >
            🎪
          </div>
          <div className="min-w-0 flex-1">
            <span className="rounded-full bg-black/40 px-3 py-1 text- font-black text-amber-300 ring-1 ring-white/15">
              {event.kategori || "Event"}
            </span>
            <h1 className="mt-2 wrap-break-word text-2xl font-black leading-tight text-white sm:text-3xl">
              {event.judul}
            </h1>
            <p className="mt-1 wrap-break-word text-sm text-white/60">
              📍 {event.lokasi || "-"} • 📅{" "}
              {String(event.tanggal ?? "").slice(0, 10) || "-"}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-black text-white ${
              habis ? "bg-red-500" : "bg-emerald-500"
            }`}
          >
            {habis ? "❌ HABIS" : `✅ ${sisa} TERSISA`}
          </span>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10">
            <p className="text- font-black tracking-widest text-white/40">
              HARGA
            </p>
            <p className="mt-1 wrap-break-word text-sm font-black text-white">
              {harga === 0 ? "GRATIS" : rupiah(harga)}
            </p>
          </div>
          <div className="rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10">
            <p className="text- font-black tracking-widest text-white/40">
              TERISI
            </p>
            <p className="mt-1 text-sm font-black text-white">
              {terisi} / {kuota}
            </p>
          </div>
          <div className="rounded-2xl bg-linear-to-br from-amber-500/20 to-pink-500/10 p-3 text-center ring-1 ring-amber-400/25">
            <p className="text- font-black tracking-widest text-amber-300">
              TOTAL
            </p>
            <p className="mt-1 wrap-break-word text-sm font-black text-white">
              {total === 0 ? "GRATIS" : rupiah(total)}
            </p>
          </div>
        </div>
      </div>

      <form
        action={jalankan}
        className="relative mt-5 overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7"
        style={{ colorScheme: "dark" }}
      >
        <h2 className="text-xl font-black text-white">📝 Formulir Pesan</h2>
        <p className="mt-1 text-sm text-white/50">
          Harga dan sisa kuota dibaca dari database, bukan dari form.
        </p>

        <input type="hidden" name="eventId" value={event.id} />

        <label className="mt-5 block">
          <span className="text-xs font-black text-white/70">
            👤 NAMA LENGKAP *
          </span>
          <input
            name="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Ahmad Fauzi"
            autoComplete="name"
            minLength={3}
            maxLength={100}
            required
            disabled={terkunci}
            className={inputClass}
          />
          {hasil.galat.nama && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-red-400">
              ⚠ {hasil.galat.nama}
            </p>
          )}
        </label>

        <label className="mt-4 block">
          <span className="text-xs font-black text-white/70">📧 EMAIL *</span>
          <input
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kamu@email.com"
            autoComplete="email"
            inputMode="email"
            maxLength={150}
            required
            disabled={terkunci}
            className={inputClass}
          />
          {hasil.galat.email && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-red-400">
              ⚠ {hasil.galat.email}
            </p>
          )}
          <p className="mt-1.5 text-xs text-white/40">
            Email ini yang dipakai buat lihat dan batalkan pesanan.
          </p>
        </label>

        <div className="mt-4">
          <span className="text-xs font-black text-white/70">
            🎟 JUMLAH TIKET * (Maks {maks})
          </span>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              aria-label="Kurangi tiket"
              disabled={terkunci || jumlahAman <= 1}
              onClick={() => setJumlah((n) => Math.max(1, n - 1))}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xl font-black text-white transition hover:bg-white hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              −
            </button>
            <input
              name="jumlah"
              type="number"
              inputMode="numeric"
              min={1}
              max={maks}
              step={1}
              value={jumlahAman}
              onChange={(e) => {
                const n = Number(e.target.value);
                setJumlah(Number.isInteger(n) ? Math.min(maks, Math.max(1, n)) : 1);
              }}
              required
              disabled={terkunci}
              aria-label="Jumlah tiket"
              className="min-h-12 w-full rounded-full border border-white/15 bg-[#2A1B52] px-5 py-3.5 text-center text-lg font-black text-white shadow-[inset_0_0_0_1000px_#2A1B52] outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 disabled:opacity-50 [-webkit-text-fill-color:white]"
            />
            <button
              type="button"
              aria-label="Tambah tiket"
              disabled={terkunci || jumlahAman >= maks}
              onClick={() => setJumlah((n) => Math.min(maks, n + 1))}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xl font-black text-white transition hover:bg-white hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              +
            </button>
          </div>
          {hasil.galat.jumlah && (
            <p role="alert" className="mt-1.5 text-xs font-bold text-red-400">
              ⚠ {hasil.galat.jumlah}
            </p>
          )}
          <p className="mt-2 text-xs text-white/50">
            Sisa kuota: <b className="text-amber-300">{sisa}</b> tiket • Terisi:{" "}
            {terisi} / {kuota}
          </p>
        </div>

        {hasil.pesan && (
          <p
            role={hasil.berhasil ? "status" : "alert"}
            className={`mt-4 rounded-2xl px-4 py-3 text-center text-sm font-bold ring-1 ${
              hasil.berhasil
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : "bg-red-500/15 text-red-300 ring-red-500/30"
            }`}
          >
            {hasil.berhasil ? "✅ " : "⚠ "}
            {hasil.pesan}
          </p>
        )}

        <button
          type="submit"
          disabled={terkunci}
          className={`mt-5 min-h-12 w-full rounded-full py-4 text-base font-black shadow-lg transition ${
            habis || sudahPesan
              ? "cursor-not-allowed bg-white/10 text-white/40"
              : "bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 text-white shadow-[0_18px_40px_-10px_rgba(249,115,22,0.7)] hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
          }`}
        >
          {habis
            ? "❌ Tiket Habis"
            : sudahPesan
              ? "✅ Sudah Terpesan"
              : lagiLoading
                ? "⏳ Menyimpan ke Database..."
                : `🎟 Pesan ${jumlahAman} Tiket${total ? ` • ${rupiah(total)}` : ""} →`}
        </button>

        {sudahPesan && (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Link
              href="/pesanan"
              className="flex min-h-12 items-center justify-center rounded-full border border-white/20 bg-white/10 px-4 py-3 text-center text-sm font-black text-white transition hover:bg-white hover:text-zinc-900"
            >
              Lihat Pesanan Saya →
            </Link>
            <button
              type="button"
              onClick={() => setSudahPesan(false)}
              className="min-h-12 rounded-full border border-white/20 bg-transparent px-4 py-3 text-sm font-black text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              Pesan Lagi
            </button>
          </div>
        )}
      </form>
    </div>
  );
}