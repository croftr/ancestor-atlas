// Nightly Vercel Schedule handler for the news feed (vercel.json -> schedules["news-update"]).
// Private function (experimentalTriggers: schedule/v1beta): only Vercel's scheduler can invoke it.
import { join } from "node:path";
import { handleSchedule } from "@vercel/schedules";
import { loadEntities, runNewsUpdate } from "../scripts/news/run.js";
import { sendNewsAlerts } from "../scripts/news/notify.js";
import { createS3Client, readS3Feed, readS3Seen, writeS3Feed, writeS3Seen } from "../scripts/news/s3.js";

/** Leave headroom inside the 300s maxDuration for the last batch and S3 writes. */
const TIME_BUDGET_MS = 240_000;

export const POST = handleSchedule(async (metadata) => {
  const startedAt = Date.now();
  console.log("Starting scheduled news update", {
    scheduleName: metadata.name,
    executionId: metadata.executionId,
    scheduledAt: metadata.scheduledAt.toISOString(),
  });

  const entities = loadEntities(join(process.cwd(), "public/data/entities.json"));
  const s3 = createS3Client();
  const feed = await readS3Feed(s3);
  const seen = await readS3Seen(s3);

  const result = await runNewsUpdate({
    entities,
    feed,
    seen,
    deadlineMs: startedAt + TIME_BUDGET_MS,
  });

  if (result.totalRead === 0 && result.problems.length > 0) {
    throw new Error(`All news feeds failed (${result.problems.length} errors)`);
  }

  if (result.todo.length > 0 && result.judged === 0 && result.failed > 0) {
    throw new Error(`News classification failed for all ${result.failed} item(s)`);
  }

  if (result.judged > 0) {
    await Promise.all([writeS3Seen(s3, result.seen), writeS3Feed(s3, result.feed)]);
  }

  let notifySummary: unknown = null;
  try {
    notifySummary = await sendNewsAlerts({ feed: result.feed, entities });
  } catch (err) {
    console.error("News alert dispatch failed (feed upload unaffected)", err);
  }

  console.log("Finished scheduled news update", {
    scheduleName: metadata.name,
    executionId: metadata.executionId,
    durationMs: Date.now() - startedAt,
    totalRead: result.totalRead,
    todo: result.todo.length,
    judged: result.judged,
    kept: result.kept.length,
    leftOut: result.left.length,
    failed: result.failed,
    deferred: result.deferred,
    feedProblems: result.problems.length,
    totalStories: result.feed.stories.length,
    alerts: notifySummary,
  });
});
