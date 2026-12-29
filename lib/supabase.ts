// lib/supabase.ts
// Client PUBLIK. Hanya boleh pakai publishable/anon key.
// Secret key tempatnya di lib/supabase-server.ts, jangan pernah di sini.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunciPublik =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !kunciPublik) {
  console.error(
    "Supabase publik belum dikonfigurasi. Cek NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local dan di Vercel, lalu redeploy."
  );
}

let client: SupabaseClient | null = null;

export function createSupabaseBrowserClient(): SupabaseClient {
  if (!client) {
    client = createClient(
      url || "https://placeholder.supabase.co",
      kunciPublik || "placeholder-key",
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
  }
  return client;
}

export const supabase = createSupabaseBrowserClient();