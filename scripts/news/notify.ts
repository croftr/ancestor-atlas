// Nightly email alerts for signed-in subscribers (called at the end of api/news-update.ts).
// Uses Supabase (service role) to read news_subscriptions/favourites/sent_notifications and
// Resend's REST API to send matching stories from noreply@ancestoratlas.org.
import { createClient } from "@supabase/supabase-js";
import type { NewsFeed, NewsStory, NewsTopic } from "../../src/news/types.js";

const SITE_URL = "https://ancestoratlas.org";
const FROM_EMAIL = "Ancestor Atlas <noreply@ancestoratlas.org>";
const MAX_STORIES_PER_EMAIL = 15;
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

const TOPIC_LABEL: Record<NewsTopic, string> = {
  hominins: "Human evolution",
  dna: "Ancient DNA",
  cultures: "Cultures",
  civilizations: "Civilizations",
  methods: "Dating & methods",
};

const CATEGORY_PAGE: Record<string, string> = {
  species: "species",
  culture: "cultures",
  civilization: "civilizations",
  city: "cities",
  event: "events",
};

export interface SubscriberRow {
  user_id: string;
  topics: NewsTopic[];
  entity_ids: string[];
  include_favourites: boolean;
  cadence: "daily" | "weekly" | "off";
  last_notified_at: string | null;
}

export interface NotifySummary {
  skipped?: boolean;
  reason?: string;
  activeSubscribers: number;
  dueSubscribers: number;
  emailed: number;
  storiesDelivered: number;
  errors: number;
}

/** Whether a subscriber should be checked for delivery on this run (`Europe/London` schedule). */
export function isSubscriberDue(
  sub: Pick<SubscriberRow, "cadence" | "last_notified_at">,
  now: Date,
): boolean {
  if (sub.cadence === "off") return false;
  if (sub.cadence === "daily") return true;

  // Weekly digest: send on Sunday in Europe/London, never twice within 20 hours.
  const weekday = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
  }).format(now);
  if (weekday !== "Sun") return false;

  if (sub.last_notified_at) {
    const elapsed = now.getTime() - Date.parse(sub.last_notified_at);
    if (Number.isFinite(elapsed) && elapsed < 20 * HOUR_MS) return false;
  }
  return true;
}

/** Return unsent, recent stories matching a subscriber's topics, explicit entities, or favourites. */
export function matchStoriesForSubscriber(
  stories: NewsStory[],
  sub: Pick<SubscriberRow, "topics" | "entity_ids" | "include_favourites" | "cadence">,
  favEntityIds: Set<string>,
  sentStoryIds: Set<string>,
  now: Date,
): NewsStory[] {
  if (sub.cadence === "off") return [];

  const topicSet = new Set<NewsTopic>(sub.topics);
  const entitySet = new Set<string>(sub.entity_ids);
  if (sub.include_favourites) {
    for (const id of favEntityIds) entitySet.add(id);
  }
  if (topicSet.size === 0 && entitySet.size === 0) return [];

  const windowDays = sub.cadence === "weekly" ? 8 : 3;
  const cutoffIso = new Date(now.getTime() - windowDays * DAY_MS).toISOString();

  return stories.filter((s) => {
    if (sentStoryIds.has(s.id)) return false;
    if (s.published < cutoffIso) return false;
    if (topicSet.has(s.topic)) return true;
    return s.entities.some((id) => entitySet.has(id));
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Render clean HTML + plain-text alert email for a batch of matched stories. */
export function renderAlertEmail(opts: {
  stories: NewsStory[];
  cadence: "daily" | "weekly";
  unsubscribeUrl: string;
  entityMeta: Map<string, { name: string; category: string }>;
}): { subject: string; html: string; text: string } {
  const { stories, cadence, unsubscribeUrl, entityMeta } = opts;
  const shown = stories.slice(0, MAX_STORIES_PER_EMAIL);
  const overflow = stories.length - shown.length;

  const subject =
    shown.length === 1
      ? `${shown[0].title.slice(0, 72)} · Ancestor Atlas`
      : cadence === "weekly"
        ? `Ancestor Atlas weekly digest: ${stories.length} new research stories`
        : `Ancestor Atlas: ${stories.length} new research stories`;

  const storyBlocksHtml = shown
    .map((s) => {
      const entityLinks = s.entities
        .map((id) => {
          const meta = entityMeta.get(id);
          const page = meta ? CATEGORY_PAGE[meta.category] : undefined;
          if (!meta || !page) return null;
          const href = `${SITE_URL}/#/${page}/${encodeURIComponent(id)}`;
          return `<a href="${escapeHtml(href)}" style="color:#8ec5ff;text-decoration:none;margin-right:10px;">${escapeHtml(meta.name)}</a>`;
        })
        .filter(Boolean)
        .join("");

      const when = [s.period.text, s.place].filter(Boolean).join(" · ");
      return `
        <div style="padding:16px 0;border-bottom:1px solid #222c44;">
          <div style="font-size:12px;color:#f0b86e;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">
            ${escapeHtml(TOPIC_LABEL[s.topic])} · ${escapeHtml(s.source)}
          </div>
          <div style="font-size:16px;font-weight:600;line-height:1.35;margin-bottom:6px;">
            <a href="${escapeHtml(s.url)}" style="color:#e8ecf4;text-decoration:none;">${escapeHtml(s.title)}</a>
          </div>
          <p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:#cbd3e6;">${escapeHtml(s.summary)}</p>
          <div style="font-size:12px;color:#8b95ab;">
            ${escapeHtml(when)}
            ${entityLinks ? `<div style="margin-top:6px;">In the atlas: ${entityLinks}</div>` : ""}
          </div>
        </div>`;
    })
    .join("");

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px 16px;background:#0b1020;color:#e8ecf4;font-family:system-ui,-apple-system,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#10172a;border:1px solid #222c44;border-radius:12px;padding:24px;">
    <div style="font-size:13px;color:#8b95ab;margin-bottom:4px;">Ancestor Atlas · ${cadence === "weekly" ? "Weekly news digest" : "Research news alert"}</div>
    <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#ffffff;">
      ${stories.length === 1 ? "New research matching your alerts" : `${stories.length} new research stories matching your alerts`}
    </h1>
    ${storyBlocksHtml}
    ${
      overflow > 0
        ? `<p style="margin:14px 0 0;font-size:13px;color:#8b95ab;">Plus ${overflow} more ${overflow === 1 ? "story" : "stories"} on <a href="${SITE_URL}/#/news" style="color:#8ec5ff;">Ancestor Atlas News</a>.</p>`
        : ""
    }
    <div style="margin-top:20px;font-size:13px;color:#8b95ab;line-height:1.6;">
      <a href="${SITE_URL}/#/news" style="color:#8ec5ff;text-decoration:none;">Browse all news</a> ·
      <a href="${SITE_URL}/#/account" style="color:#8ec5ff;text-decoration:none;">Manage alert preferences</a> ·
      <a href="${escapeHtml(unsubscribeUrl)}" style="color:#8b95ab;">Unsubscribe</a>
    </div>
  </div>
</body>
</html>`;

  const textLines = [
    `Ancestor Atlas — ${cadence === "weekly" ? "Weekly news digest" : "Research news alert"}`,
    "",
    ...shown.flatMap((s) => [
      `[${TOPIC_LABEL[s.topic]} · ${s.source}] ${s.title}`,
      s.summary,
      [s.period.text, s.place].filter(Boolean).join(" · "),
      s.url,
      "",
    ]),
    ...(overflow > 0 ? [`Plus ${overflow} more on ${SITE_URL}/#/news`, ""] : []),
    `Manage alerts: ${SITE_URL}/#/account`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ];

  return { subject, html, text: textLines.join("\n") };
}

/** Query active Supabase subscribers, match recent stories, and send alerts via Resend. */
export async function sendNewsAlerts(opts: {
  feed: NewsFeed;
  entities: { id: string; name: string; category: string }[];
  now?: Date;
}): Promise<NotifySummary> {
  const supabaseUrl = (process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  const resendKey = (process.env.RESEND_API_KEY ?? "").trim();

  if (!supabaseUrl || !serviceKey) {
    return {
      skipped: true,
      reason: "Supabase server credentials not set",
      activeSubscribers: 0,
      dueSubscribers: 0,
      emailed: 0,
      storiesDelivered: 0,
      errors: 0,
    };
  }

  const now = opts.now ?? new Date();
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Querying active subscriptions nightly also keeps Supabase's free tier active.
  const { data: subRows, error: subErr } = await admin
    .from("news_subscriptions")
    .select("user_id, topics, entity_ids, include_favourites, cadence, last_notified_at")
    .neq("cadence", "off");

  if (subErr) {
    throw new Error(`Failed to read news_subscriptions: ${subErr.message}`);
  }

  const active = (subRows ?? []) as SubscriberRow[];
  const due = active.filter((s) => isSubscriberDue(s, now));

  if (due.length === 0) {
    return {
      activeSubscribers: active.length,
      dueSubscribers: 0,
      emailed: 0,
      storiesDelivered: 0,
      errors: 0,
    };
  }

  if (!resendKey) {
    return {
      skipped: true,
      reason: "RESEND_API_KEY not set",
      activeSubscribers: active.length,
      dueSubscribers: due.length,
      emailed: 0,
      storiesDelivered: 0,
      errors: 0,
    };
  }

  const dueUserIds = due.map((s) => s.user_id);
  const [profilesRes, favsRes, sentRes] = await Promise.all([
    admin.from("profiles").select("id, unsubscribe_token").in("id", dueUserIds),
    admin.from("favourites").select("user_id, item_id").eq("item_type", "entity").in("user_id", dueUserIds),
    admin.from("sent_notifications").select("user_id, story_id").in("user_id", dueUserIds),
  ]);

  const tokenByUser = new Map<string, string>();
  for (const row of (profilesRes.data ?? []) as { id: string; unsubscribe_token: string }[]) {
    tokenByUser.set(row.id, row.unsubscribe_token);
  }

  const favsByUser = new Map<string, Set<string>>();
  for (const row of (favsRes.data ?? []) as { user_id: string; item_id: string }[]) {
    let set = favsByUser.get(row.user_id);
    if (!set) {
      set = new Set();
      favsByUser.set(row.user_id, set);
    }
    set.add(row.item_id);
  }

  const sentByUser = new Map<string, Set<string>>();
  for (const row of (sentRes.data ?? []) as { user_id: string; story_id: string }[]) {
    let set = sentByUser.get(row.user_id);
    if (!set) {
      set = new Set();
      sentByUser.set(row.user_id, set);
    }
    set.add(row.story_id);
  }

  const entityMeta = new Map(opts.entities.map((e) => [e.id, { name: e.name, category: e.category }]));

  let emailed = 0;
  let storiesDelivered = 0;
  let errors = 0;

  for (const sub of due) {
    const matched = matchStoriesForSubscriber(
      opts.feed.stories,
      sub,
      favsByUser.get(sub.user_id) ?? new Set(),
      sentByUser.get(sub.user_id) ?? new Set(),
      now,
    );
    if (matched.length === 0) continue;

    try {
      const { data: userData, error: userErr } = await admin.auth.admin.getUserById(sub.user_id);
      const email = userData?.user?.email;
      if (userErr || !email) {
        errors++;
        continue;
      }

      const token = tokenByUser.get(sub.user_id);
      const unsubscribeUrl = token
        ? `${SITE_URL}/api/unsubscribe?token=${encodeURIComponent(token)}`
        : `${SITE_URL}/#/account`;

      const { subject, html, text } = renderAlertEmail({
        stories: matched,
        cadence: sub.cadence === "daily" ? "daily" : "weekly",
        unsubscribeUrl,
        entityMeta,
      });

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: FROM_EMAIL,
          to: [email],
          subject,
          html,
          text,
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        }),
      });

      if (!res.ok) {
        console.error("Resend alert send failed", { userId: sub.user_id, status: res.status });
        errors++;
        continue;
      }

      // Record all matched stories as sent so subsequent runs never duplicate them.
      await Promise.all([
        admin.from("sent_notifications").upsert(
          matched.map((s) => ({ user_id: sub.user_id, story_id: s.id })),
          { onConflict: "user_id,story_id", ignoreDuplicates: true },
        ),
        admin
          .from("news_subscriptions")
          .update({ last_notified_at: now.toISOString() })
          .eq("user_id", sub.user_id),
      ]);

      emailed++;
      storiesDelivered += matched.length;
    } catch (err) {
      console.error("Failed to notify subscriber", { userId: sub.user_id, err });
      errors++;
    }
  }

  return {
    activeSubscribers: active.length,
    dueSubscribers: due.length,
    emailed,
    storiesDelivered,
    errors,
  };
}
