import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { authStorage } from "./storage";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

/** True when Supabase client env vars are present; false leaves auth disabled with zero UI change. */
export const isAuthConfigured = SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;

/** Optional Google OAuth button, enabled only once Google is configured in Supabase Auth. */
export const isGoogleAuthEnabled = import.meta.env.VITE_AUTH_GOOGLE === "true";

let client: SupabaseClient | null = null;

/**
 * Browser Supabase client configured for PKCE.
 *
 * `detectSessionInUrl` is off because Ancestor Atlas uses hash routing (`#/news`, `#/tours`);
 * `src/auth/store.ts` exchanges `?code=` explicitly and cleans the query string without disturbing the hash.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isAuthConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storage: authStorage,
      },
    });
  }
  return client;
}
