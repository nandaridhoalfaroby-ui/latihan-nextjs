"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function GalatEvent({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    // Detail aslinya cukup di console / log, bukan di layar pengunjung.
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <div className="relative overflow-hidden rounded- border border-red-400/30 bg-[#1E103A]/90 p-8 text-center shadow-xl backdrop-blur md:p-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-orange-500/25 blur-3xl" />

        <div className="relative">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-red-400/40 bg-red-500/15 text-3xl">
            ⚠
          </div>
          <h2 className="mt-4 text-xl font-black tracking-tight text-white">
            Data event gagal dimuat
          </h2>
          <p className="mt-2 text-sm font-medium leading-relaxed text-white/60">
            Ada gangguan pas ngambil data. Coba lagi sebentar, kalau masih
            gagal berarti servernya lagi bermasalah.
          </p>

          {error.digest && (
            <p className="mt-3 inline-flex max-w-full break-all rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text- font-bold text-white/50">
              ID: {error.digest}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                router.refresh();
                reset();
              }}
              className="min-h-12 rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-6 py-3 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:scale-[1.03]"
            >
              Coba lagi →
            </button>
            <button
              type="button"
              onClick={() => router.push("/event")}
              className="min-h-12 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-black text-white transition hover:bg-white/15 hover:text-white"
            >
              Kembali ke Katalog
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}