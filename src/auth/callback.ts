/**
 * PKCE auth callback helpers designed to coexist cleanly with hash routing (`#/news`, `#/tours`).
 */

const AUTH_QUERY_PARAMS = ["code", "error", "error_code", "error_description"] as const;
const RETURN_HASH_KEY = "ancestor-atlas.auth-return-hash";

export interface AuthCallbackParams {
  code: string | null;
  error: string | null;
}

/** Read Supabase PKCE callback parameters from `window.location.search`. */
export function readAuthCallback(search: string): AuthCallbackParams {
  const params = new URLSearchParams(search);
  const code = params.get("code");
  const error = params.get("error_description") ?? params.get("error");
  return {
    code: code && code.length > 0 ? code : null,
    error: error && error.length > 0 ? error : null,
  };
}

/**
 * Remove auth callback query parameters from a URL while preserving unrelated query params
 * and the hash route (`#/...`). Returns the relative path+search+hash string for `history.replaceState`.
 */
export function stripAuthParams(url: URL): string {
  const clean = new URL(url.toString());
  for (const key of AUTH_QUERY_PARAMS) {
    clean.searchParams.delete(key);
  }
  const search = clean.searchParams.toString();
  return `${clean.pathname}${search ? `?${search}` : ""}${clean.hash}`;
}

/** Redirect URL passed to Supabase Auth (origin + pathname, keeping the allow-list simple). */
export function authRedirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

/** Remember the current hash route across a sign-in redirect. */
export function saveReturnHash(hash: string): void {
  if (!hash.startsWith("#/")) return;
  try {
    window.sessionStorage.setItem(RETURN_HASH_KEY, hash);
  } catch {
    // Private browsing or blocked storage: non-fatal.
  }
}

/** Read and clear the saved hash route after completing sign-in. */
export function consumeReturnHash(): string | null {
  try {
    const hash = window.sessionStorage.getItem(RETURN_HASH_KEY);
    if (hash) window.sessionStorage.removeItem(RETURN_HASH_KEY);
    return hash && hash.startsWith("#/") ? hash : null;
  } catch {
    return null;
  }
}
