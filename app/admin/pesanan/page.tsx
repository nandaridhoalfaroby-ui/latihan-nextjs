"use client";

// app/admin/pesanan/page.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { rupiah } from "@/data/events";
import { batalkanPesanan } from "@/app/actions";

type Pesanan = {
  nomor: string;
  nama?: string;
  email?: string;
  event_id?: number;
  judul?: string;
  jumlah?: number;
  total?: number;
  dibuat?: string;
  created_at?: string;
  sumber: "db" | "lokal";
};

type EventRingkas = { id: number; judul?: string };

const KUNCI_LOKAL = "pesanan-eventku";

function bacaLokal(): Omit<Pesanan, "sumber">[] {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI_LOKAL) || "[]");
    return Array.isArray(isi) ? isi : [];
  } catch {
    return [];
  }
}

function nomorDari(p: { nomor?: unknown; id?: unknown }): string {
  return String(p.nomor ?? p.id ?? "");
}

export default function AdminPesanan() {
  const [pesanan, setPesanan] = useState<Pesanan[]>([]);
  const [events, setEvents] = useState<EventRingkas[]>([]);
  const [loading, setLoading] = useState(true);
  const [galat, setGalat] = useState("");
  const [syncMsg, setSyncMsg] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [belumSync, setBelumSync] = useState(0);
  const urutanMuat = useRef(0);

  const muat = useCallback(async () => {
    const giliran = ++urutanMuat.current;
    setLoading(true);

    let dariDB: Omit<Pesanan, "sumber">[] = [];
    let pesanGalat = "";

    try {
      const r = await fetch("/api/pesanan", { cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (!r.ok || !Array.isArray(j?.pesanan)) {
        pesanGalat =
          r.status === 401
            ? "Sesi admin habis. Masuk lagi dulu."
            : "Gagal mengambil pesanan dari database.";
      } else {
        dariDB = j.pesanan;
      }
    } catch {
      pesanGalat = "Tidak bisa menghubungi server.";
    }

    try {
      const r = await fetch("/api/events", { cache: "no-store" });
      const j = await r.json().catch(() => null);
      if (r.ok && Array.isArray(j?.events)) setEvents(j.events);
    } catch {
      // Judul cadangan dari baris pesanan tetap dipakai.
    }

    if (giliran !== urutanMuat.current) return;

    const nomorDB = new Set(dariDB.map(nomorDari).filter(Boolean));
    const lokal = bacaLokal();
    const lokalBaru = lokal.filter((p) => !nomorDB.has(nomorDari(p)));

    const gabung: Pesanan[] = [
      ...dariDB.map((p) => ({ ...p, nomor: nomorDari(p), sumber: "db" as const })),
      ...lokalBaru.map((p) => ({ ...p, nomor: nomorDari(p), sumber: "lokal" as const })),
    ].sort((a, b) => {
      const ta = new Date(a.dibuat ?? a.created_at ?? 0).getTime() || 0;
      const tb = new Date(b.dibuat ?? b.created_at ?? 0).getTime() || 0;
      return tb - ta;
    });

    setBelumSync(lokalBaru.length);
    setPesanan(gabung);
    setGalat(pesanGalat);
    setLoading(false);
  }, []);

  useEffect(() => {
    muat();
    const h = () => muat();
    window.addEventListener("pesanan-berubah", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("pesanan-berubah", h);
      window.removeEventListener("storage", h);
    };
  }, [muat]);

  async function syncKeDB() {
    setSyncing(true);
    setSyncMsg("");

    try {
      const nomorDB = new Set(
        pesanan.filter((p) => p.sumber === "db").map((p) => p.nomor)
      );
      const antre = bacaLokal().filter((p) => !nomorDB.has(nomorDari(p)));

      if (antre.length === 0) {
        setSyncMsg("✅ Semua pesanan sudah ada di database.");
        return;
      }

      let masuk = 0;
      let duplikat = 0;
      const gagal: string[] = [];

      for (let i = 0; i < antre.length; i += 20) {
        const potongan = antre.slice(i, i + 20);
        const r = await fetch("/api/pesanan/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pesanan: potongan }),
        });
        const j = await r.json().catch(() => null);

        if (!j) {
          gagal.push(...potongan.map(nomorDari));
          continue;
        }
        masuk += Number(j.inserted) || 0;
        duplikat += Number(j.duplikat) || 0;
        if (Array.isArray(j.gagal)) gagal.push(...j.gagal.map(String));
      }

      const bagian = [
        masuk > 0 ? `${masuk} pesanan dipindah ke database` : "",
        duplikat > 0 ? `${duplikat} sudah ada sebelumnya` : "",
        gagal.length > 0 ? `${gagal.length} ditolak (${gagal.join(", ")})` : "",
      ].filter(Boolean);

      setSyncMsg(`${gagal.length > 0 ? "⚠" : "✅"} ${bagian.join(" • ") || "Tidak ada perubahan."}`);
      await muat();
    } catch (e) {
      console.error(e);
      setSyncMsg("❌ Gagal sync, cek koneksi lalu coba lagi.");
    } finally {
      setSyncing(false);
    }
  }

  function hapusLokal(nomor: string) {
    const sisa = bacaLokal().filter((p) => nomorDari(p) !== nomor);
    localStorage.setItem(KUNCI_LOKAL, JSON.stringify(sisa));
    window.dispatchEvent(new Event("pesanan-berubah"));
  }

  const namaEvent = (p: Pesanan) => {
    if (p.judul) return p.judul;
    const e = events.find((x) => Number(x.id) === Number(p.event_id));
    return e?.judul ?? `Event ${p.event_id ?? "-"}`;
  };

  const totalTiket = pesanan.reduce((a, p) => a + Math.max(0, Number(p.jumlah) || 0), 0);
  const totalBayar = pesanan.reduce((a, p) => a + Math.max(0, Number(p.total) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-xl sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-pink-500/25 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <span className="inline-flex rounded-full bg-black/40 px-3.5 py-1 text- font-black tracking-widest text-amber-300 ring-1 ring-white/15">
            🧾 KELOLA PESANAN
          </span>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-4xl">
            Semua Pesanan,{" "}
            <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-400 bg-clip-text text-transparent">
              Aman Tersimpan.
            </span>
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Gabungan database Supabase + pesanan di perangkat ini.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-black ring-1 ring-white/10">
              🧾 {pesanan.length} Pesanan
            </span>
            <span className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-black ring-1 ring-white/10">
              🎟 {totalTiket} Tiket
            </span>
            <span className="rounded-full bg-linear-to-r from-amber-400/20 to-pink-500/20 px-4 py-1.5 text-xs font-black text-amber-300 ring-1 ring-amber-400/30">
              💰 {totalBayar === 0 ? "Gratis" : rupiah(totalBayar)}
            </span>
          </div>

          {galat && (
            <p role="alert" className="mt-4 rounded-2xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-200">
              ⚠ {galat}
            </p>
          )}

          {(belumSync > 0 || syncMsg) && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3">
              {belumSync > 0 && (
                <p className="text-sm font-bold text-amber-200">
                  ⚠ Ada {belumSync} pesanan yang masih cuma di perangkat ini.
                </p>
              )}
              {belumSync > 0 && (
                <button
                  type="button"
                  onClick={syncKeDB}
                  disabled={syncing}
                  className="inline-flex min-h-11 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-5 py-2 text-sm font-black text-white shadow-lg transition hover:scale-[1.03] disabled:cursor-wait disabled:opacity-50"
                >
                  {syncing ? "⏳ Sync…" : "🔄 Sync ke Database"}
                </button>
              )}
              {syncMsg && (
                <p role="status" className="w-full wrap-break-word text-sm font-bold text-white/80">
                  {syncMsg}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded- border border-white/10 bg-white/5 p-5">
              <div className="h-5 w-1/3 rounded-full bg-white/10" />
              <div className="mt-3 h-4 w-1/2 rounded-full bg-white/10" />
            </div>
          ))}
        </div>
      ) : pesanan.length === 0 ? (
        <div className="rounded- border border-dashed border-white/20 bg-[#1E103A]/90 p-10 text-center shadow-xl">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded- bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-4xl shadow-lg" aria-hidden="true">
            🧾
          </div>
          <p className="mt-4 text-xl font-black">Belum ada pesanan</p>
          <p className="mt-1 text-sm text-white/60">
            Pesanan baru dari user bakal muncul di sini.
          </p>
          <Link
            href="/event"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-7 py-3 text-sm font-black text-white shadow-lg transition hover:scale-[1.03]"
          >
            🎪 Lihat Event →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {pesanan.map((p) => {
            const tgl = p.dibuat ?? p.created_at;
            const d = tgl ? new Date(tgl) : null;
            const tglTampil =
              d && !Number.isNaN(d.getTime())
                ? d.toLocaleString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "";

            return (
              <article
                key={`${p.sumber}-${p.nomor}`}
                className="relative overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-5 shadow-lg transition hover:border-amber-400/30"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-black/40 px-3 py-1 text- font-black text-amber-300 ring-1 ring-white/15">
                        🧾 PESANAN #{p.nomor}
                      </span>
                      {tglTampil && (
                        <span className="rounded-full bg-white/10 px-3 py-1 text- font-bold text-white/60 ring-1 ring-white/10">
                          🕒 {tglTampil}
                        </span>
                      )}
                      {p.sumber === "lokal" && (
                        <span className="rounded-full bg-amber-400/20 px-3 py-1 text- font-black text-amber-300 ring-1 ring-amber-400/40">
                          📱 Cuma di perangkat ini
                        </span>
                      )}
                    </div>
                    <p className="mt-2 wrap-break-word text-lg font-black">{namaEvent(p)}</p>
                    <p className="mt-1 wrap-break-word text-sm text-white/60">
                      👤 {p.nama || "-"} • 📧 {p.email || "-"}
                    </p>
                    <p className="mt-1 text-xs text-white/40">
                      🎟 {Math.max(0, Number(p.jumlah) || 0)} tiket • Event ID {p.event_id ?? "-"}
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-black text-amber-300">
                    {Number(p.total) > 0 ? rupiah(Number(p.total)) : "Gratis"}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                  {p.event_id ? (
                    <Link
                      href={`/event/${p.event_id}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-white/20"
                    >
                      👁 Lihat Event
                    </Link>
                  ) : null}

                  {p.sumber === "lokal" ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus pesanan lokal #${p.nomor}?`)) {
                          hapusLokal(p.nomor);
                        }
                      }}
                      className="ml-auto inline-flex min-h-11 items-center rounded-full bg-red-500/15 px-4 py-2 text-xs font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white"
                    >
                      🗑 Hapus dari Perangkat
                    </button>
                  ) : (
                    <form
                      action={batalkanPesanan}
                      className="ml-auto"
                      onSubmit={(e) => {
                        const yakin = window.confirm(
                          `Batalkan pesanan #${p.nomor}?\n\nKuota event-nya dikembalikan.`
                        );
                        if (!yakin) {
                          e.preventDefault();
                          return;
                        }
                        hapusLokal(p.nomor);
                        setTimeout(() => muat(), 800);
                      }}
                    >
                      <input type="hidden" name="nomor" value={p.nomor} />
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center rounded-full bg-red-500/15 px-4 py-2 text-xs font-black text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500 hover:text-white"
                      >
                        🗑 Batalkan &amp; Balikin Kuota
                      </button>
                    </form>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}