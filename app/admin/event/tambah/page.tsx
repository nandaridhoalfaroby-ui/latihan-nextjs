// app/admin/event/tambah/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import FormEvent from "@/components/FormEvent";

export const metadata: Metadata = { title: "Tambah Event" };

export default function TambahEvent() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Link
        href="/admin/event"
        className="mb-4 inline-flex min-h-11 items-center font-extrabold text-amber-400 transition hover:text-amber-300"
      >
        ← Kembali ke Daftar Event
      </Link>
      <FormEvent />
    </div>
  );
}