"use client";

import { useActionState, useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { pesanTiket, type HasilPesan } from "@/app/actions";
import { rupiah, type Event } from "@/data/events";

const AWAL: HasilPesan = {
  berhasil: false,
  pesan: "",
  galat: {},
  isian: { nama: "", email: "", jumlah: "1" },
};

function PesanInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const eventId = Number(searchParams.get("event") || "");

  const [event, setEvent] = useState<Event | null>(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [jumlah, setJumlah] = useState("1");
  const [hasil, jalankan, lagiLoading] = useActionState(pesanTiket, AWAL);

  const pernahSubmit = useRef(false);
  const sudahDitangani = useRef(false);

  useEffect(() => {
    pernahSubmit.current = false;
    sudahDitangani.current = false;
    setJumlah("1");
  }, [eventId]);

  useEffect(() => {
    if (lagiLoading) pernahSubmit.current = true;
  }, [lagiLoading]);

  // Kembalikan isian dari server kalau validasi gagal,
  // tapi jangan timpa ketikan user sebelum submit.
  useEffect(() => {
    if (pernahSubmit.current && hasil.isian.jumlah) {
      setJumlah(hasil.isian.jumlah);
    }
  }, [hasil.isian.jumlah]);

  useEffect(() => {
    if (!hasil.berhasil) return;
    if (!pernahSubmit.current) return;
    if (sudahDitangani.current) return;
    if (!event) return;

    sudahDitangani.current = true;

    try {
      const lama = JSON.parse(localStorage.getItem("pesanan-eventku") || "[]");
      const listLama = Array.isArray(lama) ? lama : [];
      const jumlahPesan = Number(hasil.isian.jumlah) || 1;

      // Nomor dan total resmi harus dari server.
      // Kalau actions.ts belum ngirim, fallback ini cuma penanda lokal.
      const hasilServer = hasil as HasilPesan & {
        nomor?: number | string;
        id?: number | string;
        total?: number;
      };
      const nomorDB = hasilServer.nomor ?? hasilServer.id;

      const baru = {
        nomor: nomorDB ?? `lokal-${Date.now()}`,
        nomor_db: nomorDB ?? null,
        event_id: event.id,
        nama: hasil.isian.nama,
        email: hasil.isian.email,
        jumlah: jumlahPesan,
        total:
          typeof hasilServer.total === "number"
            ? hasilServer.total
            : (event.harga ?? 0) * jumlahPesan,
        dibuat: new Date().toISOString(),
        events: { judul: event.judul },
      };

      // Dedupe cuma kalau nomor DB-nya sama.
      // Pesanan kedua yang mirip tetap pesanan sah.
      const sudahAda =
        nomorDB !== undefined &&
        nomorDB !== null &&
        listLama.some(
          (p: any) => String(p.nomor_db ?? p.nomor) === String(nomorDB)
        );

      if (!sudahAda) {
        localStorage.setItem(
          "pesanan-eventku",
          JSON.stringify([...listLama, baru])
        );
      }

      localStorage.setItem("namaSaya", hasil.isian.nama);
      window.dispatchEvent(new Event("pesanan-berubah"));
    } catch {}

    const t = setTimeout(() => router.push("/pesanan"), 1500);
    return () => clearTimeout(t);
  }, [hasil, event, router]);

  useEffect(() => {
    let batal = false;

    async function load() {
      setLoadingEvent(true);
      setEvent(null);

      if (!Number.isInteger(eventId) || eventId <= 0) {
        setLoadingEvent(false);
        return;
      }

      try {
        const res = await fetch(`/api/events/${eventId}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Event tidak ditemukan");

        const d = await res.json();
        if (batal) return;

        setEvent({
          id: Number(d.id),
          judul: d.judul ?? d.nama ?? "Event Tanpa Nama",
          kategori: d.kategori ?? "Workshop",
          tanggal: d.tanggal ?? "",
          lokasi: d.lokasi ?? "-",
          harga: Number(d.harga ?? 0),
          kuota: Number(d.kuota ?? 50),
          terisi: Number(d.terisi ?? 0),
          gambar: d.gambar ?? null,
          deskripsi: d.deskripsi ?? "",
        });
      } catch {
        if (!batal) setEvent(null);
      } finally {
        if (!batal) setLoadingEvent(false);
      }
    }

    load();
    return () => {
      batal = true;
    };
  }, [eventId]);

  if (loadingEvent) {
    return (
      <div
        className="w-full bg-[#120826] py-16 text-center text-white"
        style={{ colorScheme: "dark" }}
      >
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-amber-400" />
        <p className="mt-4 text-sm font-bold text-white/60">
          Memuat event dari database...
        </p>
      </div>
    );
  }

  if (!event) {
    return (
      <div
        className="w-full bg-[#120826] py-10 text-center text-white"
        style={{ colorScheme: "dark" }}
      >
        <div className="mx-auto max-w-3xl px-4">
          <div className="rounded- border border-white/10 bg-[#1E103A]/90 p-10">
            <p className="text-5xl">😢</p>
            <p className="mt-2 text-2xl font-black">Event Tidak Ditemukan</p>
            <p className="mt-1 text-sm text-white/60">
              Event ini gak ada di database. Cek lagi di katalog.
            </p>
            <Link
              href="/event"
              className="mt-5 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.03]"
            >
              Lihat Semua Event →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const terisi = Number(event.terisi ?? 0);
  const sisa = Math.max(0, (event.kuota ?? 50) - terisi);
  const habis = sisa <= 0;
  const jumlahAngka = Math.min(5, Math.max(1, Number(jumlah) || 1));
  const totalPreview = (event.harga ?? 0) * jumlahAngka;

  const inputClass =
    "mt-2 min-h-12 w-full rounded-full border border-white/15 bg-[#2A1B52] px-5 py-3.5 text-base font-semibold text-white placeholder:text-white/30 shadow-[inset_0_0_0_1000px_#2A1B52] outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 [-webkit-text-fill-color:white]";

  return (
    <div className="w-full bg-[#120826] text-white" style={{ colorScheme: "dark" }}>
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex min-w-0 items-center gap-2 text-xs font-bold text-white/50">
          <Link href="/" className="shrink-0 hover:text-white">
            🏠 Beranda
          </Link>
          <span>›</span>
          <Link href="/event" className="shrink-0 hover:text-white">
            🎪 Event
          </Link>
          <span>›</span>
          <span className="truncate text-amber-300">{event.judul}</span>
        </div>

        <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-500/25 blur-3xl" />

          <div className="relative flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-3xl shadow-lg">
              🎪
            </div>
            <div className="min-w-0 flex-1">
              <span className="rounded-full bg-black/40 px-3 py-1 text- font-black text-amber-300 ring-1 ring-white/15">
                {event.kategori}
              </span>
              <h1 className="mt-2 wrap-break-word text-2xl font-black leading-tight sm:text-3xl">
                {event.judul}
              </h1>
              <p className="mt-1 wrap-break-word text-sm text-white/60">
                📍 {event.lokasi} • 📅 {event.tanggal}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-3.5 py-1.5 text- font-black ${
                habis ? "bg-red-500" : "bg-emerald-500"
              }`}
            >
              {habis ? "❌ HABIS" : `✅ ${sisa} TERSISA`}
            </span>
          </div>

          <div className="relative mt-5 grid grid-cols-3 gap-2">
            <div className="min-w-0 rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10">
              <p className="text- font-black tracking-widest text-white/40">
                HARGA
              </p>
              <p className="mt-1 wrap-break-word text-sm font-black sm:text-base">
                {event.harga === 0 ? "GRATIS" : rupiah(event.harga)}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl bg-white/5 p-3 text-center ring-1 ring-white/10">
              <p className="text- font-black tracking-widest text-white/40">
                TERISI
              </p>
              <p className="mt-1 text-sm font-black sm:text-base">
                {terisi} / {event.kuota}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl bg-linear-to-br from-amber-500/20 to-pink-500/10 p-3 text-center ring-1 ring-amber-400/25">
              <p className="text- font-black tracking-widest text-amber-300">
                TOTAL
              </p>
              <p className="mt-1 wrap-break-word text-sm font-black sm:text-base">
                {totalPreview === 0 ? "GRATIS" : rupiah(totalPreview)}
              </p>
            </div>
          </div>
        </div>

        <form
          action={jalankan}
          className="relative mt-5 overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7"
        >
          <div className="relative">
            <h2 className="text-xl font-black">📝 Formulir Pesan</h2>
            <p className="mt-1 text-sm text-white/50">
              Validasi di server, harga dan sisa dibaca dari database, bukan
              dari form.
            </p>

            <input type="hidden" name="eventId" value={event.id} />

            <label className="mt-5 block">
              <span className="text-xs font-black text-white/70">
                👤 NAMA LENGKAP *
              </span>
              <input
                name="nama"
                defaultValue={hasil.isian.nama}
                placeholder="Contoh: Ahmad Fauzi"
                autoComplete="name"
                className={inputClass}
                style={{ colorScheme: "dark" }}
              />
              {hasil.galat.nama && (
                <p className="mt-1.5 text-xs font-bold text-red-400">
                  ⚠ {hasil.galat.nama}
                </p>
              )}
            </label>

            <label className="mt-4 block">
              <span className="text-xs font-black text-white/70">📧 EMAIL *</span>
              <input
                name="email"
                type="email"
                inputMode="email"
                defaultValue={hasil.isian.email}
                placeholder="kamu@email.com"
                autoComplete="email"
                className={inputClass}
                style={{ colorScheme: "dark" }}
              />
              {hasil.galat.email && (
                <p className="mt-1.5 text-xs font-bold text-red-400">
                  ⚠ {hasil.galat.email}
                </p>
              )}
            </label>

            <label className="mt-4 block">
              <span className="text-xs font-black text-white/70">
                🎟 JUMLAH TIKET * (Maks 5)
              </span>
              <input
                name="jumlah"
                type="number"
                inputMode="numeric"
                min={1}
                max={Math.min(5, sisa)}
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                className={`${inputClass} text-center text-xl! font-black!`}
                style={{ colorScheme: "dark" }}
              />
              {hasil.galat.jumlah && (
                <p className="mt-1.5 text-xs font-bold text-red-400">
                  ⚠ {hasil.galat.jumlah}
                </p>
              )}
              <p className="mt-2 text-xs text-white/50">
                Sisa kuota: <b className="text-amber-300">{sisa}</b> tiket •
                Terisi: {terisi} / {event.kuota}
              </p>
            </label>

            {hasil.pesan && (
              <p
                role="status"
                className={`mt-4 rounded-2xl px-4 py-2.5 text-center text-sm font-bold ring-1 ${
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
              disabled={lagiLoading || habis || hasil.berhasil}
              className={`mt-5 min-h-12 w-full rounded-full py-4 text-base font-black shadow-lg transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 ${
                habis
                  ? "bg-white/10 text-white/40"
                  : "bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 shadow-[0_18px_40px_-10px_rgba(249,115,22,0.7)]"
              }`}
            >
              {habis
                ? "❌ Tiket Habis"
                : lagiLoading
                  ? "⏳ Menyimpan ke Database..."
                  : hasil.berhasil
                    ? "✅ Pesanan Tersimpan"
                    : "🎟 Pesan Tiket →"}
            </button>

            {hasil.berhasil && (
              <Link
                href="/pesanan"
                className="mt-3 flex min-h-12 items-center justify-center rounded-full border border-white/20 bg-white/10 py-3 text-center text-sm font-black transition hover:bg-white/15 hover:text-white"
              >
                Lihat Pesanan Saya →
              </Link>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Pesan() {
  return (
    <Suspense
      fallback={
        <div className="w-full bg-[#120826] py-10 text-center text-white">
          Memuat...
        </div>
      }
    >
      <PesanInner />
    </Suspense>
  );
}