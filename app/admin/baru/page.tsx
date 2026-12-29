// app/admin/event/baru/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import FormEvent from "@/components/FormEvent";

export const metadata: Metadata = { title: "Tambah Event" };

export default function Baru() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Link
        href="/admin/event"
        className="mb-4 inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-black transition hover:bg-white hover:text-zinc-900"
      >
        ← Kembali ke Event
      </Link>
      <FormEvent />
    </div>
  );
}