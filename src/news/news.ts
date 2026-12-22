import { useEffect, useState } from "react";
import { mediaUrl } from "../config";
import type { Era } from "../timeline/layout";
import { NEWS_TOPICS, type NewsFeed, type NewsStory, type NewsTopic } from "./types";

/** How each topic is named on the page. */
export const TOPIC_LABELS: Record<NewsTopic, string> = {
  hominins: "Human evolution",
  dna: "Ancient DNA",
  cultures: "Prehistoric cultures",
  civilizations: "Civilizations",
  methods: "Dating & methods",
};

export type NewsSort = "newest" | "oldest" | "period-oldest" | "period-newest";
export const NEWS_SORTS: NewsSort[] = ["newest", "oldest", "period-oldest", "period-newest"];
export const SORT_LABELS: Record<NewsSort, string> = {
  newest: "Newest published",
  oldest: "Oldest published",
  "period-oldest": "Period: oldest first",
  "period-newest": "Period: most recent first",
};

export interface NewsFilters {
  q?: string;
  topic?: NewsTopic;
  entity?: string;
  era?: string;
  outlet?: string;
  paper?: boolean;
  sort?: NewsSort;
  /** Story id to scroll to and highlight on arrival. */
  story?: string;
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Whether a story matches a search: every word must appear in headline, summary, period, place, outlets or linked entities. */
export function matches(s: NewsStory, query: string, entityName: (id: string) => string): boolean {
  const words = fold(query.trim()).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = fold(
    [s.title, s.summary, s.period.text, s.place ?? "", s.source, ...(s.also ?? []).map((c) => c.source), ...s.entities.map(entityName)].join(" "),
  );
  return words.every((w) => hay.includes(w));
}

/** Whether a story links to `entityId` (or any of its child member ids for a group entity like Ancient Egypt). */
export function matchesEntity(s: NewsStory, entityId: string, childIds?: readonly string[]): boolean {
  if (s.entities.includes(entityId)) return true;
  if (!childIds?.length) return false;
  return childIds.some((id) => s.entities.includes(id));
}

/** Stories linked to an entity (and its group members, if any), newest first. */
export function storiesForEntity(stories: readonly NewsStory[], entityId: string, childIds?: readonly string[]): NewsStory[] {
  return stories
    .filter((s) => matchesEntity(s, entityId, childIds))
    .sort((a, b) => b.published.localeCompare(a.published));
}

/** Whether a story's historical period overlaps an era. */
export function matchesEra(s: NewsStory, era: Era): boolean {
  const from = s.period.from;
  const to = Math.max(s.period.from, s.period.to);
  return to >= era.start && (era.end >= 1 ? from <= era.end : from < era.end);
}

/** Whether a story was reported by an outlet (primary or "Also in"). */
export function matchesOutlet(s: NewsStory, outlet: string): boolean {
  return s.source === outlet || (s.also ?? []).some((c) => c.source === outlet);
}

/** Filter and sort stories according to `filters`. */
export function filterStories(
  stories: readonly NewsStory[],
  filters: NewsFilters,
  opts: {
    entityName: (id: string) => string;
    childIdsOf?: (id: string) => readonly string[] | undefined;
    eraByLabel?: (label: string) => Era | undefined;
  },
): NewsStory[] {
  const era = filters.era ? opts.eraByLabel?.(filters.era) : undefined;
  const childIds = filters.entity ? opts.childIdsOf?.(filters.entity) : undefined;
  const filtered = stories.filter((s) => {
    if (filters.topic && s.topic !== filters.topic) return false;
    if (filters.entity && !matchesEntity(s, filters.entity, childIds)) return false;
    if (era && !matchesEra(s, era)) return false;
    if (filters.outlet && !matchesOutlet(s, filters.outlet)) return false;
    if (filters.paper && !s.doi) return false;
    if (filters.q && !matches(s, filters.q, opts.entityName)) return false;
    return true;
  });
  const sort = filters.sort ?? "newest";
  return [...filtered].sort((a, b) => {
    if (sort === "oldest") return a.published.localeCompare(b.published);
    if (sort === "period-oldest") return a.period.from - b.period.from || b.published.localeCompare(a.published);
    if (sort === "period-newest") return b.period.to - a.period.to || b.published.localeCompare(a.published);
    return b.published.localeCompare(a.published);
  });
}

/** Parse `#/news?...` query parameters into NewsFilters. */
export function parseNewsHash(hash: string): NewsFilters {
  const clean = hash.replace(/^#\/?/, "");
  const [path, query] = clean.split("?");
  if (path.split("/")[0] !== "news" || !query) return {};
  const params = new URLSearchParams(query);
  const out: NewsFilters = {};
  const q = params.get("q");
  if (q) out.q = q;
  const topic = params.get("topic") as NewsTopic | null;
  if (topic && (NEWS_TOPICS as string[]).includes(topic)) out.topic = topic;
  const entity = params.get("entity");
  if (entity) out.entity = entity;
  const era = params.get("era");
  if (era) out.era = era;
  const outlet = params.get("outlet");
  if (outlet) out.outlet = outlet;
  const paper = params.get("paper");
  if (paper === "1" || paper === "true") out.paper = true;
  const sort = params.get("sort") as NewsSort | null;
  if (sort && sort !== "newest" && (NEWS_SORTS as string[]).includes(sort)) out.sort = sort;
  const story = params.get("story");
  if (story) out.story = story;
  return out;
}

/** Build a `#/news` hash with non-empty filter query parameters. */
export function newsHash(filters: NewsFilters): string {
  const params = new URLSearchParams();
  if (filters.entity) params.set("entity", filters.entity);
  if (filters.topic) params.set("topic", filters.topic);
  if (filters.era) params.set("era", filters.era);
  if (filters.outlet) params.set("outlet", filters.outlet);
  if (filters.paper) params.set("paper", "1");
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.story) params.set("story", filters.story);
  const qs = params.toString();
  return qs ? `#/news?${qs}` : "#/news";
}

/** Navigate to the News page with filters applied (pushes a history entry so Back returns here). */
export function navigateToNews(filters: NewsFilters = {}) {
  window.location.hash = newsHash(filters);
}

/** Update the current `#/news` URL in place without adding a browser history entry. */
export function replaceNewsHash(filters: NewsFilters) {
  const next = newsHash(filters);
  if (window.location.hash !== next) {
    window.history.replaceState(null, "", next);
  }
}

export interface NewsSection { label: string; stories: NewsStory[] }

/** Stories under "This week", "Last week", then one heading per month ("September 2026"), newest first. */
export function sectionsOf(stories: NewsStory[], now = new Date(), sort: NewsSort = "newest"): NewsSection[] {
  if (sort === "period-oldest" || sort === "period-newest") {
    return stories.length ? [{ label: sort === "period-oldest" ? "Oldest period first" : "Most recent period first", stories }] : [];
  }
  const day = 86_400_000;
  const sections: NewsSection[] = [];
  const add = (label: string, s: NewsStory) => {
    const last = sections[sections.length - 1];
    if (last?.label === label) last.stories.push(s);
    else sections.push({ label, stories: [s] });
  };
  const ordered =
    sort === "oldest"
      ? [...stories].sort((a, b) => a.published.localeCompare(b.published))
      : [...stories].sort((a, b) => b.published.localeCompare(a.published));
  for (const s of ordered) {
    const age = (now.getTime() - new Date(s.published).getTime()) / day;
    if (sort === "newest" && age < 7) add("This week", s);
    else if (sort === "newest" && age < 14) add("Last week", s);
    else add(new Date(s.published).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }), s);
  }
  return sections;
}

/** "23 Oct" this year, "23 Oct 2025" before. */
export function shortDay(iso: string, now = new Date()): string {
  const d = new Date(iso);
  const sameYear = d.getUTCFullYear() === now.getUTCFullYear();
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(sameYear ? {} : { year: "numeric" }), timeZone: "UTC" });
}

// Loaded once a visit. The feed lives in the media bucket (news:update uploads it), so it changes without a deploy.
// The dev server first tries public/news/feed.json, which `news:update -- --no-upload` writes.
let feedPromise: Promise<NewsFeed | null> | null = null;

const read = (url: string) =>
  fetch(url, { cache: "no-cache" })
    .then((r) => (r.ok ? (r.json() as Promise<NewsFeed>) : null))
    .then((f) => (f && Array.isArray(f.stories) ? f : null))
    .catch(() => null);

/** The feed; an empty one when none is published yet, null when it could not be read. */
export const loadFeed = () =>
  (feedPromise ??= (async () => {
    if (import.meta.env.DEV) {
      const local = await read("/news/feed.json");
      if (local) return local;
    }
    const r = await fetch(mediaUrl("news/feed.json"), { cache: "no-cache" }).catch(() => null);
    // S3 answers 403 for a key that does not exist yet.
    if (r && (r.status === 404 || r.status === 403)) return { updated: "", stories: [] };
    if (!r?.ok) return null;
    return (r.json() as Promise<NewsFeed>).catch(() => null);
  })());

/** undefined while loading, null if it failed. */
export function useFeed(): NewsFeed | null | undefined {
  const [feed, setFeed] = useState<NewsFeed | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    loadFeed().then((f) => live && setFeed(f));
    return () => {
      live = false;
    };
  }, []);
  return feed;
}
