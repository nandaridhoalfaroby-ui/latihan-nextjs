export default function MemuatDetail() {
  return (
    <div
      className="w-full bg-[#120826] text-white"
      style={{ colorScheme: "dark" }}
      role="status"
      aria-busy="true"
      aria-label="Memuat detail event"
    >
      <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-6 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400 motion-reduce:animate-none" />
          <span className="rounded-full bg-[#2A1B52] px-3 py-1.5 text- font-black tracking-widest text-amber-300 ring-1 ring-white/15">
            MEMUAT DETAIL EVENT...
          </span>
        </div>

        <div className="grid items-start gap-6 md:grid-cols-[1.1fr_0.9fr]">
          {/* KIRI - SKELETON INFO */}
          <div className="overflow-hidden rounded- border border-white/10 bg-[#1E103A]/90 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur">
            <div className="relative h-64 overflow-hidden bg-linear-to-r from-violet-600/40 via-pink-500/40 to-orange-500/40 sm:h-80">
              <div className="absolute left-4 top-4 flex gap-2">
                <div className="h-7 w-24 animate-pulse rounded-full bg-white/20 backdrop-blur motion-reduce:animate-none" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-white/20 backdrop-blur motion-reduce:animate-none" />
              </div>
              <div className="absolute bottom-4 left-4 h-10 w-36 animate-pulse rounded-2xl bg-white/20 backdrop-blur motion-reduce:animate-none" />
              <div className="absolute inset-0 flex items-center justify-center text-6xl">
                🎪
              </div>
            </div>

            <div className="p-6 md:p-8">
              <div className="h-8 w-3/4 animate-pulse rounded-full bg-white/15 motion-reduce:animate-none" />
              <div className="mt-2.5 h-8 w-1/2 animate-pulse rounded-full bg-white/15 motion-reduce:animate-none" />

              <div className="mt-4 flex flex-wrap gap-2">
                <div className="h-6 w-32 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
                <div className="h-6 w-28 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="h-4 w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
                <div className="h-4 w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
              </div>

              <div className="mt-7 rounded-2xl border border-amber-400/20 bg-white/5 p-4">
                <div className="h-6 w-32 max-w-full animate-pulse rounded-full bg-amber-400/30 motion-reduce:animate-none" />
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500" />
                </div>
                <div className="mt-2 h-4 w-40 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
              </div>

              <div className="mt-5 flex gap-3">
                <div className="h-11 w-40 max-w-[55%] animate-pulse rounded-full bg-pink-500/40 motion-reduce:animate-none" />
                <div className="h-11 flex-1 animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
              </div>

              <div className="mt-8 h-5 w-36 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
              <div className="mt-3 space-y-3">
                <div className="h-16 w-full animate-pulse rounded-2xl border border-white/10 bg-white/5 motion-reduce:animate-none" />
                <div className="h-16 w-full animate-pulse rounded-2xl border border-white/10 bg-white/5 motion-reduce:animate-none" />
              </div>
            </div>
          </div>

          {/* KANAN - SKELETON FORM */}
          <div className="rounded- border border-white/10 bg-[#1E103A]/90 p-6 shadow-[0_25px_60px_-20px_rgba(0,0,0,0.6)] backdrop-blur md:sticky md:top-24">
            <div className="h-6 w-36 max-w-full animate-pulse rounded-full bg-linear-to-r from-amber-400/40 to-pink-500/40 motion-reduce:animate-none" />
            <div className="mt-2 h-4 w-48 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
            <div className="mt-5 space-y-3">
              <div className="h-12 w-full animate-pulse rounded-xl border border-white/10 bg-[#2A1B52] motion-reduce:animate-none" />
              <div className="h-12 w-full animate-pulse rounded-xl border border-white/10 bg-[#2A1B52] motion-reduce:animate-none" />
              <div className="h-12 w-full animate-pulse rounded-xl border border-white/10 bg-[#2A1B52] motion-reduce:animate-none" />
            </div>
            <div className="mt-4 h-16 w-full animate-pulse rounded-2xl border border-white/10 bg-[#2A1B52] motion-reduce:animate-none" />
            <div className="mt-4 h-12 w-full animate-pulse rounded-full bg-linear-to-r from-amber-400 via-orange-500 to-pink-500 shadow-lg shadow-pink-500/30 motion-reduce:animate-none" />
            <div className="mx-auto mt-3 h-4 w-32 max-w-full animate-pulse rounded-full bg-white/10 motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  );
}