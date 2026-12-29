"use client";

// components/FormMasuk.tsx
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { masuk } from "@/app/login/actions";

type Hasil = { pesan: string; sisaPercobaan?: number; diblokirSampai?: number };

const MAKS_PERCOBAAN = 5;

export default function FormMasuk({ dari }: { dari: string }) {
  const [hasil, kirim, sedangKirim] = useActionState(masuk, { pesan: "" } as Hasil);
  const [lihatSandi, setLihatSandi] = useState(false);
  const [sisaDetik, setSisaDetik] = useState(0);

  useEffect(() => {
    if (!hasil.diblokirSampai) {
      setSisaDetik(0);
      return;
    }
    const update = () =>
      setSisaDetik(
        Math.max(0, Math.ceil((hasil.diblokirSampai! - Date.now()) / 1000))
      );
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [hasil.diblokirSampai]);

  const diblokir = sisaDetik > 0;
  const sisaPercobaan =
    hasil.sisaPercobaan == null
      ? null
      : Math.min(MAKS_PERCOBAAN, Math.max(0, hasil.sisaPercobaan));

  const menit = Math.floor(sisaDetik / 60);
  const detik = String(sisaDetik % 60).padStart(2, "0");

  return (
    <div
      className="flex min-h-dvh w-full items-center justify-center bg-[#120826] px-4 py-10 text-white"
      style={{ colorScheme: "dark" }}
    >
      <div className="w-full max-w-md">
        <div className="text-center">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-violet-600 via-pink-500 to-orange-500 text-3xl font-black shadow-lg shadow-pink-500/30"
            aria-hidden="true"
          >
            E
          </div>
          <p className="mt-3 text-2xl font-black tracking-tight">
            Event
            <span className="bg-linear-to-r from-amber-300 to-pink-400 bg-clip-text text-transparent">
              Ku
            </span>{" "}
            <span className="text-sm font-bold text-white/40">• ADMIN</span>
          </p>
          <p className="mt-1 text-sm text-white/50">
            Masuk untuk kelola event &amp; pesanan
          </p>
        </div>

        <form
          action={kirim}
          className="relative mt-6 overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-2xl sm:p-7"
        >
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-pink-500/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative">
            <span className="inline-flex rounded-full bg-black/40 px-3.5 py-1 text- font-black tracking-widest text-amber-300 ring-1 ring-white/15">
              🔐 MASUK ADMIN
            </span>
            <h1 className="mt-3 text-3xl font-black leading-tight">
              Selamat Datang
              <br />
              Kembali, Admin 👋
            </h1>

            {sisaPercobaan !== null && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="flex gap-1" aria-hidden="true">
                  {Array.from({ length: MAKS_PERCOBAAN }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-2 w-6 rounded-full ${
                        i < sisaPercobaan
                          ? "bg-linear-to-r from-amber-400 to-pink-500"
                          : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-white/50">
                  {diblokir
                    ? "⛔ Diblokir"
                    : `Sisa ${sisaPercobaan}/${MAKS_PERCOBAAN} percobaan`}
                </span>
              </div>
            )}

            <input type="hidden" name="dari" value={dari} />

            <label className="mt-5 block">
              <span className="text-xs font-black text-white/70">
                🔑 KATA SANDI ADMIN *
              </span>
              <div className="relative mt-2">
                <input
                  type={lihatSandi ? "text" : "password"}
                  name="sandi"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  required
                  disabled={diblokir || sedangKirim}
                  className="min-h-12 w-full rounded-full border border-white/15 bg-[#2A1B52] px-5 py-3.5 pr-28 text-base font-semibold text-white shadow-[inset_0_0_0_1000px_#2A1B52] outline-none transition placeholder:text-white/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 disabled:opacity-50 [-webkit-text-fill-color:white]"
                  style={{ colorScheme: "dark" }}
                />
                <button
                  type="button"
                  onClick={() => setLihatSandi((v) => !v)}
                  aria-pressed={lihatSandi}
                  aria-label={lihatSandi ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                  className="absolute right-2 top-1/2 flex min-h-11 -translate-y-1/2 items-center rounded-full bg-white/10 px-3 py-1.5 text-xs font-black text-white/70 ring-1 ring-white/10 transition hover:bg-white hover:text-zinc-900"
                >
                  {lihatSandi ? "🙈 Sembunyi" : "👁 Lihat"}
                </button>
              </div>
            </label>

            {hasil.pesan && (
              <div
                role="alert"
                className={`mt-4 rounded-2xl px-4 py-3 text-center text-sm font-bold ring-1 ${
                  diblokir
                    ? "bg-red-500/20 text-red-200 ring-red-500/40"
                    : "bg-red-500/15 text-red-300 ring-red-500/30"
                }`}
              >
                <p>⚠ {hasil.pesan}</p>
                {diblokir && (
                  <>
                    <p className="mt-1 text-lg font-black tabular-nums">
                      ⏳ {menit}:{detik}
                    </p>
                    <p className="mt-1 text-xs font-normal text-white/60">
                      Tombol login terkunci sampai hitungan selesai.
                    </p>
                  </>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={sedangKirim || diblokir}
              className="mt-5 min-h-12 w-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 py-4 text-base font-black shadow-lg shadow-orange-500/30 transition hover:scale-[1.01] disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {diblokir
                ? `⛔ Diblokir - Tunggu ${menit}:${detik}`
                : sedangKirim
                  ? "⏳ Memeriksa..."
                  : "🔓 Masuk ke Admin →"}
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-white/40">
              <span>🔒 Khusus admin</span>
              <span aria-hidden="true">•</span>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center font-black text-white/70 hover:text-white"
              >
                Balik ke Beranda
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}