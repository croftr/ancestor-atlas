import { useEffect } from "react";
import { create } from "zustand";
import type { NewsTopic } from "../news/types";
import { applySettings, extractSettings, sanitizeSettings, startSettingsSync } from "./settingsSync";
import { useAuthStore } from "./store";
import { getSupabase } from "./supabase";
import type { Favourite, FavouriteItemType, NewsCadence, NewsSubscription, SyncedSettings, TourProgress } from "./types";

export const favKey = (itemType: FavouriteItemType, itemId: string) => `${itemType}:${itemId}`;

function buildKeySet(items: Favourite[]): Set<string> {
  const s = new Set<string>();
  for (const f of items) s.add(favKey(f.item_type, f.item_id));
  return s;
}

export interface UserDataState {
  loadedForUser: string | null;
  loading: boolean;
  favourites: Favourite[];
  favouriteKeys: Set<string>;
  newsSub: NewsSubscription | null;
  tourProgress: Record<string, TourProgress>;
  syncError: string | null;
  loadForUser: (userId: string) => Promise<void>;
  reset: () => void;
  toggleFavourite: (itemType: FavouriteItemType, itemId: string) => Promise<boolean>;
  saveNewsSubscription: (input: {
    topics: NewsTopic[];
    entity_ids?: string[];
    include_favourites: boolean;
    cadence: NewsCadence;
  }) => Promise<{ error: string | null }>;
  recordTourProgress: (tourId: string, stopIndex: number, completed: boolean) => Promise<void>;
  clearTourProgress: (tourId: string) => Promise<void>;
}

const progressTimers = new Map<string, number>();

export const useUserDataStore = create<UserDataState>((set, get) => ({
  loadedForUser: null,
  loading: false,
  favourites: [],
  favouriteKeys: new Set(),
  newsSub: null,
  tourProgress: {},
  syncError: null,

  loadForUser: async (userId: string) => {
    const supabase = getSupabase();
    if (!supabase) return;
    set({ loading: true, syncError: null });

    const [profileRes, favsRes, subRes, progressRes] = await Promise.all([
      supabase.from("profiles").select("settings").eq("id", userId).maybeSingle(),
      supabase.from("favourites").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("news_subscriptions").select("*").eq("user_id", userId).maybeSingle(),
      supabase.from("tour_progress").select("*").eq("user_id", userId),
    ]);

    // Guard against stale async responses if the user signed out mid-load.
    if (useAuthStore.getState().user?.id !== userId) return;

    const favourites = (favsRes.data ?? []) as Favourite[];
    const progressRows = (progressRes.data ?? []) as TourProgress[];
    const tourProgress: Record<string, TourProgress> = {};
    for (const row of progressRows) tourProgress[row.tour_id] = row;

    const newsSub = (subRes.data ?? null) as NewsSubscription | null;
    const firstError = profileRes.error ?? favsRes.error ?? subRes.error ?? progressRes.error;

    set({
      loadedForUser: userId,
      loading: false,
      favourites,
      favouriteKeys: buildKeySet(favourites),
      newsSub,
      tourProgress,
      syncError: firstError ? firstError.message : null,
    });

    // Apply synced settings from profile, or seed remote profile on first sign-in.
    if (!profileRes.error && profileRes.data) {
      const remote = sanitizeSettings(profileRes.data.settings);
      if (Object.keys(remote).length > 0) {
        applySettings(remote);
      } else {
        const local = extractSettings();
        void supabase.from("profiles").update({ settings: local }).eq("id", userId);
      }
    }
  },

  reset: () => {
    for (const timer of progressTimers.values()) window.clearTimeout(timer);
    progressTimers.clear();
    set({
      loadedForUser: null,
      loading: false,
      favourites: [],
      favouriteKeys: new Set(),
      newsSub: null,
      tourProgress: {},
      syncError: null,
    });
  },

  toggleFavourite: async (itemType, itemId) => {
    const supabase = getSupabase();
    const userId = useAuthStore.getState().user?.id;
    if (!supabase || !userId) return false;

    const key = favKey(itemType, itemId);
    const prev = get().favourites;
    const exists = get().favouriteKeys.has(key);

    if (exists) {
      const next = prev.filter((f) => !(f.item_type === itemType && f.item_id === itemId));
      set({ favourites: next, favouriteKeys: buildKeySet(next), syncError: null });
      const { error } = await supabase
        .from("favourites")
        .delete()
        .eq("user_id", userId)
        .eq("item_type", itemType)
        .eq("item_id", itemId);
      if (error) {
        set({ favourites: prev, favouriteKeys: buildKeySet(prev), syncError: error.message });
        return false;
      }
      return true;
    }

    const optimistic: Favourite = {
      user_id: userId,
      item_type: itemType,
      item_id: itemId,
      created_at: new Date().toISOString(),
    };
    const next = [optimistic, ...prev];
    set({ favourites: next, favouriteKeys: buildKeySet(next), syncError: null });

    const { error } = await supabase.from("favourites").insert({
      user_id: userId,
      item_type: itemType,
      item_id: itemId,
    });
    if (error) {
      set({ favourites: prev, favouriteKeys: buildKeySet(prev), syncError: error.message });
      return false;
    }
    return true;
  },

  saveNewsSubscription: async ({ topics, entity_ids, include_favourites, cadence }) => {
    const supabase = getSupabase();
    const userId = useAuthStore.getState().user?.id;
    if (!supabase || !userId) return { error: "You are not signed in." };

    const existing = get().newsSub;
    const payload = {
      user_id: userId,
      topics,
      entity_ids: entity_ids ?? existing?.entity_ids ?? [],
      include_favourites,
      cadence,
    };

    const { data, error } = await supabase
      .from("news_subscriptions")
      .upsert(payload, { onConflict: "user_id" })
      .select("*")
      .single();

    if (error) {
      set({ syncError: error.message });
      return { error: error.message };
    }

    set({ newsSub: data as NewsSubscription, syncError: null });
    return { error: null };
  },

  recordTourProgress: async (tourId, stopIndex, completed) => {
    const supabase = getSupabase();
    const userId = useAuthStore.getState().user?.id;
    if (!supabase || !userId) return;

    const prev = get().tourProgress[tourId];
    const nextCompleted = Boolean(completed || prev?.completed);
    const clampedIndex = Math.max(0, Math.floor(stopIndex));

    if (prev && prev.stop_index === clampedIndex && prev.completed === nextCompleted) return;

    const optimistic: TourProgress = {
      user_id: userId,
      tour_id: tourId,
      stop_index: clampedIndex,
      completed: nextCompleted,
      updated_at: new Date().toISOString(),
    };
    set((s) => ({ tourProgress: { ...s.tourProgress, [tourId]: optimistic } }));

    const existingTimer = progressTimers.get(tourId);
    if (existingTimer !== undefined) window.clearTimeout(existingTimer);

    const flush = async () => {
      progressTimers.delete(tourId);
      if (useAuthStore.getState().user?.id !== userId) return;
      const latest = get().tourProgress[tourId];
      if (!latest) return;
      await supabase.from("tour_progress").upsert(
        {
          user_id: userId,
          tour_id: tourId,
          stop_index: latest.stop_index,
          completed: latest.completed,
        },
        { onConflict: "user_id,tour_id" },
      );
    };

    if (nextCompleted && !prev?.completed) {
      await flush();
    } else {
      progressTimers.set(tourId, window.setTimeout(() => void flush(), 600));
    }
  },

  clearTourProgress: async (tourId) => {
    const supabase = getSupabase();
    const userId = useAuthStore.getState().user?.id;
    if (!supabase || !userId) return;

    const prev = get().tourProgress;
    const next = { ...prev };
    delete next[tourId];
    set({ tourProgress: next });

    await supabase.from("tour_progress").delete().eq("user_id", userId).eq("tour_id", tourId);
  },
}));

/** Save synced globe settings to the signed-in user's profile row. */
async function saveRemoteSettings(userId: string, settings: SyncedSettings): Promise<void> {
  const supabase = getSupabase();
  if (!supabase || useAuthStore.getState().user?.id !== userId) return;
  await supabase.from("profiles").update({ settings }).eq("id", userId);
}

/** Hook mounted once in App.tsx to keep user data and globe settings synced with Supabase. */
export function useUserDataSync(): void {
  const userId = useAuthStore((s) => s.user?.id ?? null);

  useEffect(() => {
    if (!userId) {
      useUserDataStore.getState().reset();
      return;
    }

    let stopSettings: (() => void) | null = null;
    let cancelled = false;

    void useUserDataStore
      .getState()
      .loadForUser(userId)
      .then(() => {
        if (cancelled) return;
        stopSettings = startSettingsSync((settings) => {
          void saveRemoteSettings(userId, settings);
        });
      });

    return () => {
      cancelled = true;
      stopSettings?.();
    };
  }, [userId]);
}
