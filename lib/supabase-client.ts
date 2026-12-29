// lib/supabase.ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const kunciPublik =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !kunciPublik) {
  console.error(
    "Supabase belum dikonfigurasi: cek NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY di .env.local dan Vercel."
  );
}

let client: SupabaseClient | null = null;

export function createSupabaseBrowserClient(): SupabaseClient {
  if (!client) {
    client = createClient(url ?? "", kunciPublik ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export const supabase = createSupabaseBrowserClient();