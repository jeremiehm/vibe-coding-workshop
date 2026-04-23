import { createClient as createSupabaseClient } from "@supabase/supabase-js";

function normalizeSupabaseUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, "");
  const restIdx = url.indexOf("/rest/v1");
  if (restIdx !== -1) {
    url = url.slice(0, restIdx);
  }
  return url.replace(/\/+$/, "");
}

function getPublicSupabaseKey(): string | undefined {
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return publishable || anon;
}

export function createClient() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = getPublicSupabaseKey();
  if (!rawUrl?.trim() || !key) {
    throw new Error(
      "Missing Supabase client key in .env.local: set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (dashboard: API Keys → Publishable) or legacy NEXT_PUBLIC_SUPABASE_ANON_KEY. Restart npm run dev after editing.",
    );
  }
  const url = normalizeSupabaseUrl(rawUrl);
  return createSupabaseClient(url, key);
}
