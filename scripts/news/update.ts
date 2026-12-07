// npm run news:update [-- --no-upload] [--dry-run] [--days <n>]
//
// The news feed (docs/news-feed.md): reads the outlets in feeds.ts, asks Claude which new items are about human
// evolution or the world before 1 CE and to describe them (classify.ts), joins reports of the same finding, and
// uploads news/feed.json to the media bucket, where #/news reads it. Also runs nightly on Vercel via
// api/news-update.ts (vercel.json -> schedules["news-update"]).
//
//   --no-upload  write data/build/news/feed.json and public/news/feed.json (gitignored; the dev server reads it)
//                but leave the bucket alone
//   --dry-run    fetch the feeds and list the new items only; no Claude calls, nothing written
//   --days <n>   ignore items published more than n days ago (default 30)
//
// Settings in .env.local: ANTHROPIC_API_KEY (or an `ant auth login` profile), optional NEWS_MODEL.
// Uploading needs AWS credentials (Rob's `aws sso login` locally, or AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY).
// raw/news/seen.json in the bucket (mirrored in data/build/news/seen.json) remembers every item already judged,
// so each costs once across local and scheduled runs; data/build/news/report.md lists what this run kept and left out.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { NewsFeed } from "../../src/news/types.js";
import { finish, knownIds } from "./merge.js";
import { formatReport, loadEntities, runNewsUpdate } from "./run.js";
import { createS3Client, FEED_KEY, readS3Feed, readS3Seen, SEEN_KEY, writeS3Feed, writeS3Seen } from "./s3.js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const OUT_DIR = "data/build/news";
const LOCAL_FEED = `${OUT_DIR}/feed.json`;
const DEV_FEED = "public/news/feed.json";
const SEEN = `${OUT_DIR}/seen.json`;
const REPORT = `${OUT_DIR}/report.md`;

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const opt = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const upload = !flag("--no-upload");
const dryRun = flag("--dry-run");
const days = Number(opt("--days") ?? 30);
const fail: (msg: string) => never = (msg) => {
  console.error(msg);
  process.exit(1);
};

const readJson = <T>(path: string, empty: T): T => (existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as T) : empty);

/** The published feed plus any story this machine's local feed has that it lacks (by id or coverage URL). */
function withLocal(published: NewsFeed): NewsFeed {
  if (!existsSync(LOCAL_FEED)) return published;
  const local = JSON.parse(readFileSync(LOCAL_FEED, "utf8")) as NewsFeed;
  const known = knownIds(published);
  const extra = local.stories.filter((s) => !known.has(s.id));
  return extra.length ? { ...published, stories: [...published.stories, ...extra] } : published;
}

/** Writes the feed locally (and for the dev server), then uploads it to S3 unless --no-upload. */
async function publish(out: NewsFeed, s3: ReturnType<typeof createS3Client> | null) {
  mkdirSync(OUT_DIR, { recursive: true });
  const json = `${JSON.stringify(out)}\n`;
  writeFileSync(LOCAL_FEED, json);
  mkdirSync("public/news", { recursive: true });
  writeFileSync(DEV_FEED, json);
  if (!s3) {
    console.log(`Wrote ${LOCAL_FEED} and ${DEV_FEED} (not uploaded).`);
    return;
  }
  try {
    await writeS3Feed(s3, out);
  } catch (e) {
    fail(
      `upload failed (AWS login expired? aws sso login):\n${(e as Error).message}\nThe feed is in ${LOCAL_FEED}; rerun to try again.`,
    );
  }
  console.log(`Uploaded ${FEED_KEY}: ${out.stories.length} stories.`);
}

async function main() {
  const entities = loadEntities("public/data/entities.json");
  const localSeen = readJson<Record<string, string>>(SEEN, {});
  const s3 = upload ? createS3Client() : null;

  let published: NewsFeed;
  let remoteSeen: Record<string, string> = {};
  if (s3) {
    try {
      published = await readS3Feed(s3);
      remoteSeen = await readS3Seen(s3);
    } catch (e) {
      fail(`could not read the published feed from S3 (AWS login expired? aws sso login):\n${(e as Error).message}`);
    }
  } else {
    published = readJson<NewsFeed>(LOCAL_FEED, { updated: "", stories: [] });
  }

  // Stories an earlier --no-upload run kept on this machine are marked seen, so they would never be judged again:
  // carry them over from the local feed, or they would never reach the bucket.
  const feed = upload ? withLocal(published) : published;
  const seen = { ...remoteSeen, ...localSeen };
  const carried = feed.stories.length - published.stories.length;

  const result = await runNewsUpdate({ entities, feed, seen, days, dryRun });

  if (dryRun) {
    for (const it of result.todo) console.log(`  ${it.published.slice(0, 10)} ${it.source}: ${it.title}`);
    return;
  }

  if (carried > 0) console.log(`${carried} story(ies) from this machine's last run not yet published.`);

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(REPORT, formatReport(result));
  console.log(`Report: ${REPORT}`);

  if (!result.todo.length) {
    if (carried > 0) await publish({ updated: new Date().toISOString(), stories: finish(feed.stories) }, s3);
    const hasLocalOnlySeen = Object.keys(localSeen).some((id) => !(id in remoteSeen));
    if (s3 && hasLocalOnlySeen) {
      await writeS3Seen(s3, seen);
      console.log(`Synced ${SEEN_KEY}: ${Object.keys(seen).length} seen item(s).`);
    }
    return;
  }

  writeFileSync(SEEN, `${JSON.stringify(result.seen, null, 1)}\n`);
  if (s3 && result.judged > 0) {
    await writeS3Seen(s3, result.seen);
  }
  await publish(result.feed, s3);
}

main().catch((e) => fail(String(e?.stack ?? e)));
