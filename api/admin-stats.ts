// Admin-only usage & user activity endpoint (GET /api/admin-stats).
// Allow-listed emails live strictly server-side in `ADMIN_EMAILS` (never shipped in client JS).
// Unauthenticated requests get 401; signed-in non-admin users get `{ isAdmin: false }` (200)
// so the frontend renders nothing without DevTools error noise.
import { createClient } from "@supabase/supabase-js";
import type { FavouriteItemType, NewsCadence } from "../src/auth/types.js";
import type { NewsTopic } from "../src/news/types.js";

const DAY_MS = 86_400_000;
const NEWS_TOPICS: NewsTopic[] = ["hominins", "dna", "cultures", "civilizations", "methods"];

export interface AdminUserSummary {
  id: string;
  email: string;
  createdAt: string;
  lastSignInAt: string | null;
  favouritesCount: number;
  recentFavourites: { itemType: FavouriteItemType; itemId: string }[];
  toursStarted: number;
  toursCompleted: number;
  alertCadence: NewsCadence;
  alertTopics: NewsTopic[];
  alertIncludeFavourites: boolean;
  lastNotifiedAt: string | null;
  emailsSent: number;
}

export interface AdminStatsPayload {
  isAdmin: true;
  generatedAt: string;
  summary: {
    totalUsers: number;
    newUsers7d: number;
    newUsers30d: number;
    activeUsers7d: number;
    activeUsers30d: number;
    totalFavourites: number;
    favouritesByType: Record<FavouriteItemType, number>;
    alertsActive: number;
    alertsDaily: number;
    alertsWeekly: number;
    alertsIncludeFavourites: number;
    toursStarted: number;
    toursCompleted: number;
    emailsSentTotal: number;
    emailsSent7d: number;
  };
  topFavourites: { itemType: FavouriteItemType; itemId: string; count: number }[];
  tourStats: { tourId: string; started: number; completed: number }[];
  topicCounts: { topic: NewsTopic; count: number }[];
  users: AdminUserSummary[];
}

export interface RawAdminData {
  users: { id: string; email: string | null; createdAt: string; lastSignInAt: string | null }[];
  favourites: { user_id: string; item_type: FavouriteItemType; item_id: string; created_at: string }[];
  subscriptions: {
    user_id: string;
    topics: NewsTopic[];
    entity_ids: string[];
    include_favourites: boolean;
    cadence: NewsCadence;
    last_notified_at: string | null;
  }[];
  tourProgress: { user_id: string; tour_id: string; stop_index: number; completed: boolean; updated_at: string }[];
  sentNotifications: { user_id: string; story_id: string; sent_at: string }[];
}

export interface AdminStatsDeps {
  adminEmails: Set<string>;
  getCallerByToken: (token: string) => Promise<{ email: string | null; emailConfirmed: boolean; error: string | null }>;
  fetchAllData: () => Promise<RawAdminData>;
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function extractBearer(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = header.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

export function parseAdminEmails(raw: string | undefined): Set<string> {
  const set = new Set<string>();
  if (!raw) return set;
  for (const part of raw.split(",")) {
    const email = part.trim().toLowerCase();
    if (email) set.add(email);
  }
  return set;
}

/** Pure aggregation helper so all metrics can be thoroughly unit-tested. */
export function buildAdminStats(data: RawAdminData, now = new Date()): AdminStatsPayload {
  const nowMs = now.getTime();
  const cutoff7d = nowMs - 7 * DAY_MS;
  const cutoff30d = nowMs - 30 * DAY_MS;

  let newUsers7d = 0;
  let newUsers30d = 0;
  let activeUsers7d = 0;
  let activeUsers30d = 0;

  for (const u of data.users) {
    const created = Date.parse(u.createdAt);
    if (Number.isFinite(created)) {
      if (created >= cutoff7d) newUsers7d++;
      if (created >= cutoff30d) newUsers30d++;
    }
    const lastSeen = Date.parse(u.lastSignInAt ?? u.createdAt);
    if (Number.isFinite(lastSeen)) {
      if (lastSeen >= cutoff7d) activeUsers7d++;
      if (lastSeen >= cutoff30d) activeUsers30d++;
    }
  }

  const favouritesByType: Record<FavouriteItemType, number> = { entity: 0, tour: 0, news: 0 };
  const favCountByItem = new Map<string, { itemType: FavouriteItemType; itemId: string; count: number }>();
  const favsByUser = new Map<string, { itemType: FavouriteItemType; itemId: string; createdAt: string }[]>();

  for (const f of data.favourites) {
    if (f.item_type in favouritesByType) favouritesByType[f.item_type]++;
    const key = `${f.item_type}:${f.item_id}`;
    const existing = favCountByItem.get(key);
    if (existing) existing.count++;
    else favCountByItem.set(key, { itemType: f.item_type, itemId: f.item_id, count: 1 });

    let list = favsByUser.get(f.user_id);
    if (!list) {
      list = [];
      favsByUser.set(f.user_id, list);
    }
    list.push({ itemType: f.item_type, itemId: f.item_id, createdAt: f.created_at });
  }

  const topFavourites = [...favCountByItem.values()]
    .sort((a, b) => b.count - a.count || a.itemId.localeCompare(b.itemId))
    .slice(0, 12);

  const subByUser = new Map<string, RawAdminData["subscriptions"][number]>();
  const topicCountMap = new Map<NewsTopic, number>(NEWS_TOPICS.map((t) => [t, 0]));
  let alertsActive = 0;
  let alertsDaily = 0;
  let alertsWeekly = 0;
  let alertsIncludeFavourites = 0;

  for (const s of data.subscriptions) {
    subByUser.set(s.user_id, s);
    if (s.cadence !== "off") {
      alertsActive++;
      if (s.cadence === "daily") alertsDaily++;
      if (s.cadence === "weekly") alertsWeekly++;
      if (s.include_favourites) alertsIncludeFavourites++;
      for (const t of s.topics) {
        if (topicCountMap.has(t)) topicCountMap.set(t, (topicCountMap.get(t) ?? 0) + 1);
      }
    }
  }

  const topicCounts = NEWS_TOPICS.map((topic) => ({ topic, count: topicCountMap.get(topic) ?? 0 }));

  const tourStatsMap = new Map<string, { tourId: string; started: number; completed: number }>();
  const toursByUser = new Map<string, { started: number; completed: number }>();
  let toursStarted = 0;
  let toursCompleted = 0;

  for (const tp of data.tourProgress) {
    toursStarted++;
    if (tp.completed) toursCompleted++;

    const agg = tourStatsMap.get(tp.tour_id) ?? { tourId: tp.tour_id, started: 0, completed: 0 };
    agg.started++;
    if (tp.completed) agg.completed++;
    tourStatsMap.set(tp.tour_id, agg);

    const uAgg = toursByUser.get(tp.user_id) ?? { started: 0, completed: 0 };
    uAgg.started++;
    if (tp.completed) uAgg.completed++;
    toursByUser.set(tp.user_id, uAgg);
  }

  const tourStats = [...tourStatsMap.values()].sort(
    (a, b) => b.started - a.started || b.completed - a.completed || a.tourId.localeCompare(b.tourId),
  );

  const emailsByUser = new Map<string, number>();
  let emailsSent7d = 0;
  for (const n of data.sentNotifications) {
    emailsByUser.set(n.user_id, (emailsByUser.get(n.user_id) ?? 0) + 1);
    const sent = Date.parse(n.sent_at);
    if (Number.isFinite(sent) && sent >= cutoff7d) emailsSent7d++;
  }

  const users: AdminUserSummary[] = data.users
    .map((u) => {
      const userFavs = (favsByUser.get(u.id) ?? []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const sub = subByUser.get(u.id);
      const t = toursByUser.get(u.id);
      return {
        id: u.id,
        email: u.email ?? "(no email)",
        createdAt: u.createdAt,
        lastSignInAt: u.lastSignInAt,
        favouritesCount: userFavs.length,
        recentFavourites: userFavs.slice(0, 10).map(({ itemType, itemId }) => ({ itemType, itemId })),
        toursStarted: t?.started ?? 0,
        toursCompleted: t?.completed ?? 0,
        alertCadence: sub?.cadence ?? "off",
        alertTopics: sub?.cadence && sub.cadence !== "off" ? sub.topics : [],
        alertIncludeFavourites: Boolean(sub && sub.cadence !== "off" && sub.include_favourites),
        lastNotifiedAt: sub?.last_notified_at ?? null,
        emailsSent: emailsByUser.get(u.id) ?? 0,
      };
    })
    .sort((a, b) => (b.lastSignInAt ?? b.createdAt).localeCompare(a.lastSignInAt ?? a.createdAt));

  return {
    isAdmin: true,
    generatedAt: now.toISOString(),
    summary: {
      totalUsers: data.users.length,
      newUsers7d,
      newUsers30d,
      activeUsers7d,
      activeUsers30d,
      totalFavourites: data.favourites.length,
      favouritesByType,
      alertsActive,
      alertsDaily,
      alertsWeekly,
      alertsIncludeFavourites,
      toursStarted,
      toursCompleted,
      emailsSentTotal: data.sentNotifications.length,
      emailsSent7d,
    },
    topFavourites,
    tourStats,
    topicCounts,
    users,
  };
}

function createDefaultDeps(): AdminStatsDeps | null {
  const url = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceKey) return null;

  const adminEmails = parseAdminEmails(process.env.ADMIN_EMAILS);
  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    adminEmails,
    async getCallerByToken(token) {
      const { data, error } = await admin.auth.getUser(token);
      if (error || !data.user) {
        return { email: null, emailConfirmed: false, error: error?.message ?? "Invalid session" };
      }
      return {
        email: data.user.email ?? null,
        emailConfirmed: Boolean(data.user.email_confirmed_at),
        error: null,
      };
    },
    async fetchAllData() {
      const users: RawAdminData["users"] = [];
      for (let page = 1; page <= 20; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
        if (error) throw new Error(`listUsers failed: ${error.message}`);
        const batch = data?.users ?? [];
        for (const u of batch) {
          users.push({
            id: u.id,
            email: u.email ?? null,
            createdAt: u.created_at,
            lastSignInAt: u.last_sign_in_at ?? null,
          });
        }
        if (batch.length < 200) break;
      }

      const [favsRes, subsRes, progRes, sentRes] = await Promise.all([
        admin.from("favourites").select("user_id, item_type, item_id, created_at"),
        admin.from("news_subscriptions").select("user_id, topics, entity_ids, include_favourites, cadence, last_notified_at"),
        admin.from("tour_progress").select("user_id, tour_id, stop_index, completed, updated_at"),
        admin.from("sent_notifications").select("user_id, story_id, sent_at"),
      ]);

      const err = favsRes.error ?? subsRes.error ?? progRes.error ?? sentRes.error;
      if (err) throw new Error(`Admin query failed: ${err.message}`);

      return {
        users,
        favourites: (favsRes.data ?? []) as RawAdminData["favourites"],
        subscriptions: (subsRes.data ?? []) as RawAdminData["subscriptions"],
        tourProgress: (progRes.data ?? []) as RawAdminData["tourProgress"],
        sentNotifications: (sentRes.data ?? []) as RawAdminData["sentNotifications"],
      };
    },
  };
}

export async function handleAdminStats(
  request: Request,
  injectedDeps?: AdminStatsDeps | null,
  now?: Date,
): Promise<Response> {
  const deps = injectedDeps === undefined ? createDefaultDeps() : injectedDeps;
  if (!deps) {
    return json(503, { error: "Admin stats are not configured on this server." });
  }

  const token = extractBearer(request);
  if (!token) {
    return json(401, { error: "Missing authorization token." });
  }

  const caller = await deps.getCallerByToken(token);
  if (caller.error || !caller.email) {
    return json(401, { error: "Invalid or expired session." });
  }

  const isAdmin = caller.emailConfirmed && deps.adminEmails.has(caller.email.trim().toLowerCase());
  if (!isAdmin) {
    return json(200, { isAdmin: false });
  }

  try {
    const raw = await deps.fetchAllData();
    return json(200, buildAdminStats(raw, now));
  } catch (err) {
    console.error("Failed to build admin stats", err);
    return json(500, { error: "Could not load admin stats." });
  }
}

export async function GET(request: Request): Promise<Response> {
  return handleAdminStats(request);
}
