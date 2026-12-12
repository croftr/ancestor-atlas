import type { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";
import { authRedirectUrl, consumeReturnHash, readAuthCallback, saveReturnHash, stripAuthParams } from "./callback";
import { requestPersistentStorage } from "./storage";
import { getSupabase, isAuthConfigured, isGoogleAuthEnabled } from "./supabase";

export type AuthStatus = "disabled" | "loading" | "signed_out" | "signed_in";

export interface AuthState {
  configured: boolean;
  googleEnabled: boolean;
  status: AuthStatus;
  user: User | null;
  session: Session | null;
  authError: string | null;
  /** Initialise auth once on app startup (safe under React StrictMode). */
  init: () => Promise<void>;
  sendMagicLink: (email: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<{ error: string | null }>;
  clearError: () => void;
}

let initPromise: Promise<void> | null = null;

function applySession(set: (partial: Partial<AuthState>) => void, session: Session | null) {
  if (session) requestPersistentStorage();
  set({
    session,
    user: session?.user ?? null,
    status: session ? "signed_in" : "signed_out",
  });
}

export const useAuthStore = create<AuthState>((set, get) => ({
  configured: isAuthConfigured,
  googleEnabled: isGoogleAuthEnabled,
  status: isAuthConfigured ? "loading" : "disabled",
  user: null,
  session: null,
  authError: null,

  init: () => {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      const supabase = getSupabase();
      if (!supabase) {
        set({ status: "disabled", user: null, session: null });
        return;
      }

      // Handle PKCE redirect (?code=... or ?error=...) before subscribing so the
      // exchange runs once and the query string is cleaned without disturbing `#/...`.
      const { code, error: callbackError } = readAuthCallback(window.location.search);
      if (callbackError) {
        set({ authError: callbackError });
        window.history.replaceState(null, "", stripAuthParams(new URL(window.location.href)));
      } else if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        const cleaned = stripAuthParams(new URL(window.location.href));
        window.history.replaceState(null, "", cleaned);
        if (error) {
          set({ authError: error.message });
        } else {
          const returnHash = consumeReturnHash();
          if (returnHash && (!window.location.hash || window.location.hash === "#/")) {
            window.location.hash = returnHash;
          }
        }
      }

      const { data, error } = await supabase.auth.getSession();
      if (error) {
        set({ authError: error.message, status: "signed_out", session: null, user: null });
      } else {
        applySession(set, data.session);
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        applySession(set, session);
      });
    })();
    return initPromise;
  },

  sendMagicLink: async (rawEmail: string) => {
    const supabase = getSupabase();
    if (!supabase) return { error: "Accounts are not configured." };
    const email = rawEmail.trim();
    if (!email) return { error: "Please enter an email address." };

    set({ authError: null });
    saveReturnHash(window.location.hash);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: authRedirectUrl() },
    });
    if (error) return { error: error.message };
    return { error: null };
  },

  signInWithGoogle: async () => {
    const supabase = getSupabase();
    if (!supabase) return { error: "Accounts are not configured." };

    set({ authError: null });
    saveReturnHash(window.location.hash);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: authRedirectUrl() },
    });
    if (error) return { error: error.message };
    return { error: null };
  },

  signOut: async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    set({ authError: null });
    await supabase.auth.signOut();
    set({ session: null, user: null, status: "signed_out" });
  },

  deleteAccount: async () => {
    const supabase = getSupabase();
    const token = get().session?.access_token;
    if (!supabase || !token) return { error: "You are not signed in." };

    try {
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        let message = "Could not delete your account. Please try again.";
        try {
          const body = (await res.json()) as { error?: string };
          if (body.error) message = body.error;
        } catch {
          // Non-JSON error response; keep fallback message.
        }
        return { error: message };
      }
    } catch {
      return { error: "Network error while deleting your account. Please try again." };
    }

    await supabase.auth.signOut({ scope: "local" });
    set({ session: null, user: null, status: "signed_out", authError: null });
    return { error: null };
  },

  clearError: () => set({ authError: null }),
}));
