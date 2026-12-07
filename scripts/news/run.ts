// Core news feed update pipeline shared between the local CLI (`scripts/news/update.ts`) and the nightly
// Vercel scheduled function (`api/news-update.ts`).
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import type { NewsFeed, NewsStory } from "../../src/news/types.js";
import { classify, MODEL, systemPrompt, type AtlasEntity, type KnownStory, type Verdict } from "./classify.js";
import { FEEDS, type Feed } from "./feeds.js";
import { addCoverage, finish, knownIds, sameAs, storyFrom } from "./merge.js";
import { idOf, parseFeed, type FeedItem } from "./parse.js";

/** Items per Claude request. */
export const BATCH = 12;
/** How far back the stories offered for joining reach. */
const KNOWN_DAYS = 45;
const FEED_TIMEOUT_MS = 15_000;
const USER_AGENT = "AncestorAtlasNews/1.0 (+https://ancestoratlas.org/; reads each feed once a day at most)";

export interface LeftOutItem {
  item: FeedItem;
  reason: string;
}

export interface RunNewsUpdateOptions {
  entities: AtlasEntity[];
  feed: NewsFeed;
  seen: Record<string, string>;
  /** Ignore items published more than this many days ago (default 30). */
  days?: number;
  /** Fetch feeds and list new items only; no Claude calls. */
  dryRun?: boolean;
  /** Stop starting new Claude batches once Date.now() reaches this epoch ms, preserving completed work. */
  deadlineMs?: number;
  /** Current time override (for tests). */
  nowMs?: number;
  feeds?: Feed[];
  fetchImpl?: typeof fetch;
  classifyImpl?: (system: string, items: FeedItem[], known: KnownStory[]) => Promise<Verdict[]>;
  log?: (msg: string) => void;
  warn?: (msg: string) => void;
}

export interface RunNewsUpdateResult {
  feed: NewsFeed;
  seen: Record<string, string>;
  todo: FeedItem[];
  totalRead: number;
  kept: NewsStory[];
  left: LeftOutItem[];
  problems: string[];
  failed: number;
  deferred: number;
  judged: number;
}

export function loadEntities(path: string): AtlasEntity[] {
  return (JSON.parse(readFileSync(path, "utf8")) as AtlasEntity[]).map(({ id, name, category, start_year, end_year }) => ({
    id,
    name,
    category,
    start_year,
    end_year,
  }));
}

async function fetchFeeds(
  feeds: Feed[],
  fetchImpl: typeof fetch,
  log: (msg: string) => void,
  warn: (msg: string) => void,
): Promise<{ items: FeedItem[]; problems: string[] }> {
  const results = await Promise.all(
    feeds.map(async (f) => {
      try {
        const r = await fetchImpl(f.url, {
          headers: {
            "User-Agent": USER_AGENT,
            Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
          },
          signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const got = parseFeed(await r.text(), f.source);
        if (!got.length) throw new Error("no items");
        log(`  ${f.id}: ${got.length}`);
        return { items: got, problem: null };
      } catch (e) {
        const msg = (e as Error).message;
        warn(`  ${f.id}: ${msg}`);
        return { items: [] as FeedItem[], problem: `${f.id} (${f.url}): ${msg}` };
      }
    }),
  );

  const items: FeedItem[] = [];
  const problems: string[] = [];
  for (const r of results) {
    items.push(...r.items);
    if (r.problem) problems.push(r.problem);
  }
  return { items, problems };
}

export async function runNewsUpdate(opts: RunNewsUpdateOptions): Promise<RunNewsUpdateResult> {
  const days = opts.days ?? 30;
  const nowMs = opts.nowMs ?? Date.now();
  const feeds = opts.feeds ?? FEEDS;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const log = opts.log ?? console.log;
  const warn = opts.warn ?? console.warn;

  const entityIds = new Set(opts.entities.map((e) => e.id));
  const seen: Record<string, string> = { ...opts.seen };
  const inFeed = knownIds(opts.feed);

  log(`Reading ${feeds.length} feeds…`);
  const { items, problems } = await fetchFeeds(feeds, fetchImpl, log, warn);
  const since = new Date(nowMs - days * 86_400_000).toISOString();
  const fresh = new Map<string, FeedItem>();
  for (const it of items) {
    const id = idOf(it.url);
    if (it.published >= since && !seen[id] && !inFeed.has(id) && !fresh.has(id)) fresh.set(id, it);
  }
  // Oldest first, so a finding's first report becomes the story and later ones its coverage.
  const todo = [...fresh.values()].sort((a, b) => a.published.localeCompare(b.published));
  log(`${todo.length} new item(s) in the last ${days} days (${items.length} read).`);

  if (opts.dryRun || !todo.length) {
    return {
      feed: { updated: opts.feed.updated, stories: finish(opts.feed.stories) },
      seen,
      todo,
      totalRead: items.length,
      kept: [],
      left: [],
      problems,
      failed: 0,
      deferred: 0,
      judged: 0,
    };
  }

  let client: Anthropic | undefined;
  const judge =
    opts.classifyImpl ??
    ((system: string, batch: FeedItem[], known: KnownStory[]) => {
      client ??= new Anthropic();
      return classify(client, system, batch, known);
    });

  const system = systemPrompt(opts.entities);
  const stories: NewsStory[] = opts.feed.stories.map((s) => ({
    ...s,
    also: s.also && [...s.also],
    entities: [...s.entities],
  }));
  const kept: NewsStory[] = [];
  const left: LeftOutItem[] = [];
  let failed = 0;
  let deferred = 0;
  let judged = 0;

  for (let i = 0; i < todo.length; i += BATCH) {
    if (opts.deadlineMs !== undefined && Date.now() >= opts.deadlineMs) {
      deferred = todo.length - i;
      warn(`Time budget reached; deferring ${deferred} remaining item(s) to the next run.`);
      break;
    }
    const batch = todo.slice(i, i + BATCH);
    const cutoff = new Date(nowMs - KNOWN_DAYS * 86_400_000).toISOString();
    const known: KnownStory[] = stories
      .filter((s) => s.published >= cutoff)
      .map(({ id, title, summary }) => ({ id, title, summary }));
    let verdicts: Verdict[];
    try {
      verdicts = await judge(system, batch, known);
    } catch (e) {
      // Not marked seen, so the next run tries these again.
      failed += batch.length;
      warn(`Judging items ${i + 1}–${i + batch.length} failed: ${(e as Error).message}`);
      continue;
    }
    const byIndex = new Map(verdicts.map((v) => [v.index, v]));
    const batchIds = batch.map((it) => idOf(it.url));
    let n = 0;
    batch.forEach((item, j) => {
      const id = batchIds[j];
      const v = byIndex.get(j);
      if (!v) {
        left.push({ item, reason: "no verdict (left out as unsure)" });
        seen[id] = "left out: no verdict";
        return;
      }
      const outcome = storyFrom(item, v, entityIds);
      if ("left" in outcome) {
        left.push({ item, reason: outcome.left });
        seen[id] = `left out: ${outcome.left}`;
        return;
      }
      const story = outcome.story;
      const ref = /^\d+$/.test(v.same_as)
        ? Number(v.same_as) < j
          ? batchIds[Number(v.same_as)]
          : undefined
        : v.same_as || undefined;
      const first = sameAs(story, ref, stories);
      if (first) addCoverage(first, story);
      else {
        stories.push(story);
        kept.push(story);
      }
      seen[id] = first ? `kept, as coverage of ${first.id}` : "kept";
      n++;
    });
    judged += batch.length;
    log(`Judging items ${i + 1}–${i + batch.length}: ${n} kept`);
  }

  return {
    feed: { updated: new Date(nowMs).toISOString(), stories: finish(stories) },
    seen,
    todo,
    totalRead: items.length,
    kept,
    left,
    problems,
    failed,
    deferred,
    judged,
  };
}

export function formatReport(res: Pick<RunNewsUpdateResult, "kept" | "left" | "problems" | "failed" | "deferred">): string {
  const extras = [
    res.failed ? `${res.failed} not judged (request failed; tried again next run)` : "",
    res.deferred ? `${res.deferred} deferred (time budget; tried again next run)` : "",
  ].filter(Boolean);
  const lines = [
    `# News update ${new Date().toISOString().slice(0, 16).replace("T", " ")}`,
    "",
    `Model ${MODEL}. Kept ${res.kept.length}, left out ${res.left.length}${extras.length ? `, ${extras.join(", ")}` : ""}.`,
    "",
    "## Kept",
    ...res.kept.map(
      (s) =>
        `- **${s.title}** (${s.source}) · ${s.topic} · ${s.period.text}${s.entities.length ? ` · ${s.entities.join(", ")}` : ""}\n  ${s.summary}`,
    ),
    "",
    "## Left out",
    ...res.left.map(({ item, reason }) => `- ${item.title} (${item.source}): ${reason}`),
  ];
  if (res.problems.length) lines.push("", "## Feeds that failed", ...res.problems.map((p) => `- ${p}`));
  return `${lines.join("\n")}\n`;
}
