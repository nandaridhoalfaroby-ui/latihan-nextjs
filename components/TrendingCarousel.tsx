"use client";

// components/TrendingCarousel.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Event } from "@/data/events";
import KartuEvent from "@/components/KartuEvent";

export default function TrendingCarousel({ events }: { events: Event[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [berhenti, setBerhenti] = useState(false);
  const [indexAktif, setIndexAktif] = useState(0);
  const [bisaGeser, setBisaGeser] = useState(false);
  const timerSentuh = useRef<number | null>(null);

  const daftar = Array.isArray(events) ? events : [];

  const lebarLangkah = useCallback(() => {
    const el = ref.current;
    const kartu = el?.querySelector<HTMLElement>("[data-kartu]");
    return kartu ? kartu.offsetWidth + 16 : 340;
  }, []);

  const sinkron = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setBisaGeser(el.scrollWidth > el.clientWidth + 10);
    const langkah = lebarLangkah();
    const maks = Math.max(0, daftar.length - 1);
    setIndexAktif(
      Math.min(maks, Math.max(0, Math.round(el.scrollLeft / langkah)))
    );
  }, [daftar.length, lebarLangkah]);

  useEffect(() => {
    sinkron();
    window.addEventListener("resize", sinkron);
    return () => window.removeEventListener("resize", sinkron);
  }, [sinkron]);

  useEffect(() => {
    if (berhenti || !bisaGeser) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const t = window.setInterval(() => {
      const el = ref.current;
      if (!el || document.hidden) return;
      const diUjung =
        el.scrollLeft + el.clientWidth >= el.scrollWidth - 10;
      el.scrollTo({
        left: diUjung ? 0 : el.scrollLeft + lebarLangkah(),
        behavior: "smooth",
      });
    }, 4000);

    return () => window.clearInterval(t);
  }, [berhenti, bisaGeser, lebarLangkah]);

  useEffect(
    () => () => {
      if (timerSentuh.current) window.clearTimeout(timerSentuh.current);
    },
    []
  );

  function geser(kiri: boolean) {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({
      left: kiri ? -lebarLangkah() : lebarLangkah(),
      behavior: "smooth",
    });
  }

  function keIndex(i: number) {
    ref.current?.scrollTo({ left: i * lebarLangkah(), behavior: "smooth" });
  }

  function sentuhMulai() {
    if (timerSentuh.current) window.clearTimeout(timerSentuh.current);
    setBerhenti(true);
  }

  function sentuhSelesai() {
    if (timerSentuh.current) window.clearTimeout(timerSentuh.current);
    timerSentuh.current = window.setTimeout(() => setBerhenti(false), 4000);
  }

  if (daftar.length === 0) return null;

  return (
    <section className="w-full" aria-labelledby="judul-trending">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-amber-400/20 to-pink-500/20 px-4 py-2 text- font-black tracking-[0.18em] text-amber-300 ring-1 ring-amber-400/30 backdrop-blur">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
            </span>
            🔥 TRENDING MINGGU INI
          </span>
          <h2
            id="judul-trending"
            className="mt-3 text-3xl font-black leading-[1.05] tracking-tight sm:text-4xl"
          >
            Event Terdekat{" "}
            <span className="bg-linear-to-r from-amber-300 via-orange-400 to-pink-500 bg-clip-text text-transparent">
              Buat Kamu
            </span>
          </h2>
          <p className="mt-1.5 text-sm font-medium text-white/60">
            Jangan sampai kehabisan tiket, pesan dari sekarang!
          </p>
        </div>

        <div className="flex items-center gap-2">
          {bisaGeser && (
            <>
              <button
                type="button"
                onClick={() => geser(true)}
                aria-label="Geser ke event sebelumnya"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#1E103A]/90 text-xl font-black text-white shadow-lg backdrop-blur transition hover:scale-110 hover:border-amber-400/50 hover:text-amber-300"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                onClick={() => geser(false)}
                aria-label="Geser ke event berikutnya"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 text-xl font-black text-white shadow-[0_10px_25px_-8px_rgba(249,115,22,0.7)] transition hover:scale-110"
              >
                <span aria-hidden="true">›</span>
              </button>
            </>
          )}
          <Link
            href="/event"
            className="inline-flex min-h-11 items-center rounded-full border border-white/15 bg-white/5 px-5 py-3 text-xs font-black text-white backdrop-blur transition hover:border-white/30 hover:bg-white/10"
          >
            Semua Event →
          </Link>
        </div>
      </div>

      <div
        ref={ref}
        onScroll={sinkron}
        onMouseEnter={() => setBerhenti(true)}
        onMouseLeave={() => setBerhenti(false)}
        onFocus={() => setBerhenti(true)}
        onBlur={() => setBerhenti(false)}
        onTouchStart={sentuhMulai}
        onTouchEnd={sentuhSelesai}
        className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:px-0"
      >
        {daftar.map((e) => (
          <div
            key={e.id}
            data-kartu
            className="w- max-w-80 shrink-0 snap-start sm:w-80"
          >
            <KartuEvent event={e} />
          </div>
        ))}
      </div>

      {bisaGeser && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          {daftar.map((e, i) => (
            <button
              key={e.id}
              type="button"
              onClick={() => keIndex(i)}
              aria-label={`Ke event ${i + 1}: ${e.judul ?? ""}`}
              aria-current={i === indexAktif ? "true" : undefined}
              className="flex h-11 items-center px-1"
            >
              <span
                aria-hidden="true"
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === indexAktif
                    ? "w-8 bg-linear-to-r from-amber-400 to-pink-500 shadow-lg"
                    : "w-2 bg-white/25 hover:bg-white/45"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}