"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Both values are public by design: row-level security in the database is what protects each user's data.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True once the Supabase project URL and publishable key are in .env.local. */
export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

/** The browser Supabase client, or null when logins aren't set up (the app runs in demo mode). */
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  client ??= createClient(url!, key!, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
