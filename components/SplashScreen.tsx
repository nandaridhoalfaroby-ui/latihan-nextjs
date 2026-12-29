"use client";

// components/SplashScreen.tsx
import { useCallback, useEffect, useRef, useState } from "react";

const KUNCI = "eventku-splash";
const BATAS_VIDEO_MS = 9000;

export default function SplashScreen() {
  const [tahap, setTahap] = useState<"cek" | "video" | "loading" | "selesai">(
    "cek"
  );
  const [progress, setProgress] = useState(0);
  const [fade, setFade] = useState(false);
  const [bersuara, setBersuara] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const selesaiRef = useRef(false);

  const tutup = useCallback(() => {
    if (selesaiRef.current) return;
    selesaiRef.current = true;
    try {
      sessionStorage.setItem(KUNCI, "done");
    } catch {
      // sessionStorage diblokir, splash tetap ditutup.
    }
    document.body.style.overflow = "";
    setFade(true);
    window.setTimeout(() => setTahap("selesai"), 350);
  }, []);

  useEffect(() => {
    let sudah = false;
    try {
      sudah = sessionStorage.getItem(KUNCI) === "done";
    } catch {
      sudah = false;
    }

    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hematData = Boolean(
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData
    );

    if (sudah || kurangiGerak || hematData) {
      selesaiRef.current = true;
      setTahap("selesai");
      return;
    }

    setTahap("video");
    const sebelum = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = sebelum;
    };
  }, []);

  // Batas paksa: video macet atau buffering tidak boleh mengunci layar.
  useEffect(() => {
    if (tahap !== "video") return;
    const t = window.setTimeout(() => setTahap("loading"), BATAS_VIDEO_MS);
    return () => window.clearTimeout(t);
  }, [tahap]);

  useEffect(() => {
    if (tahap !== "loading") return;
    setProgress(0);
    const mulai = Date.now();
    const interval = window.setInterval(() => {
      const persen = Math.min(100, Math.round(((Date.now() - mulai) / 700) * 100));
      setProgress(persen);
      if (persen >= 100) {
        window.clearInterval(interval);
        tutup();
      }
    }, 50);
    return () => window.clearInterval(interval);
  }, [tahap, tutup]);

  const videoSelesai = useCallback(() => {
    setTahap((t) => (t === "video" ? "loading" : t));
  }, []);

  function lewati() {
    videoRef.current?.pause();
    tutup();
  }

  async function nyalakanSuara() {
    const v = videoRef.current;
    if (!v) return;
    try {
      v.muted = false;
      v.volume = 1;
      await v.play();
      setBersuara(true);
    } catch {
      setBersuara(false);
    }
  }

  function matikanSuara() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    setBersuara(false);
  }

  if (tahap === "selesai") return null;

  const teksLoading =
    progress < 33
      ? "Menyiapkan panggung..."
      : progress < 66
        ? "Memuat event terbaik..."
        : "Siap menjelajah!";

  return (
    <div
      role="dialog"
      aria-label="Intro EventKu"
      className={`fixed inset-0 z-[9999] flex flex-col overflow-hidden bg-[#120826] text-white transition-opacity duration-300 ${
        fade ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      style={{ colorScheme: "dark" }}
    >
      {tahap === "video" ? (
        <>
          <video
            ref={videoRef}
            src="/EventKu_video_intro_opening_671ca743.mp4"
            autoPlay
            muted
            playsInline
            preload="metadata"
            onEnded={videoSelesai}
            onError={videoSelesai}
            onStalled={videoSelesai}
            onClick={() => {
              if (!bersuara) void nyalakanSuara();
            }}
            className="h-full w-full cursor-pointer object-cover"
          />

          {!bersuara && (
            <button
              type="button"
              onClick={() => void nyalakanSuara()}
              className="absolute left-1/2 top-1/2 min-h-12 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-black/60 px-7 py-4 text-base font-black ring-2 ring-amber-400/60 backdrop-blur transition hover:scale-[1.05] hover:bg-black/80"
            >
              🔊 Klik untuk Nyalakan Suara
              <span className="mt-1 block text-xs font-bold text-white/70">
                Welcome to EventKu!
              </span>
            </button>
          )}

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={bersuara ? matikanSuara : () => void nyalakanSuara()}
              aria-pressed={bersuara}
              className="min-h-11 rounded-full bg-black/50 px-4 py-2 text-xs font-black ring-1 ring-white/25 backdrop-blur transition hover:bg-black/70"
            >
              {bersuara ? "🔊 Suara Nyala" : "🔇 Suara Mati"}
            </button>
            <button
              type="button"
              onClick={lewati}
              className="min-h-11 rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 px-6 py-2 text-sm font-black shadow-lg transition hover:scale-[1.03]"
            >
              Lewati Intro →
            </button>
          </div>
        </>
      ) : (
        <>
          <div
            className="pointer-events-none absolute -left-20 -top-20 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-pink-600/30 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex items-center gap-3">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-amber-300 via-orange-400 to-pink-500 text-3xl font-black shadow-[0_20px_50px_-10px_rgba(249,115,22,0.8)]"
                aria-hidden="true"
              >
                E
              </div>
              <div className="text-left">
                <p className="text-3xl font-black leading-none">EventKu</p>
                <p className="mt-1 text- font-black tracking-[0.25em] text-white/60">
                  JELAJAHI • PESAN • HADIR
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm font-bold text-white/70" aria-live="polite">
              {teksLoading}
            </p>
            <div
              className="mt-4 h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Memuat EventKu"
            >
              <div
                className="h-full rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-black text-amber-300">{progress}%</p>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
                🎪 Konser
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
                💻 Workshop
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold ring-1 ring-white/15">
                🎨 Festival
              </span>
            </div>
          </div>

          <p className="relative px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs font-bold text-white/40">
            © 2026 EventKu • Dibuat dengan ❤ di Indonesia
          </p>
        </>
      )}
    </div>
  );
}