// Reading and writing news/feed.json (public, 5-minute cache) and raw/news/seen.json (private per bucket-policy.json)
// in the media bucket via AWS SDK v3. Works with AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY on Vercel and with
// `aws sso login` locally.
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { NewsFeed } from "../../src/news/types.js";

export const NEWS_BUCKET = process.env.NEWS_S3_BUCKET || "robs-ancestors-atlas";
// Don't read AWS_REGION: Vercel's Lambda runtime sets it to the function's compute region (e.g. us-west-1),
// whereas the media bucket lives in eu-west-2.
export const NEWS_REGION = process.env.NEWS_S3_REGION || "eu-west-2";
export const FEED_KEY = "news/feed.json";
export const SEEN_KEY = "raw/news/seen.json";

export function createS3Client(): S3Client {
  return new S3Client({ region: NEWS_REGION });
}

function s3ErrorInfo(err: unknown): { name?: string; status?: number } {
  if (!err || typeof err !== "object") return {};
  const e = err as { name?: string; $metadata?: { httpStatusCode?: number } };
  return { name: e.name, status: e.$metadata?.httpStatusCode };
}

function isMissingObject(err: unknown): boolean {
  const { name, status } = s3ErrorInfo(err);
  return name === "NoSuchKey" || name === "NotFound" || status === 404;
}

function isAccessDenied(err: unknown): boolean {
  const { name, status } = s3ErrorInfo(err);
  return name === "AccessDenied" || status === 403;
}

/** Reads the published feed directly from S3 (bypassing CloudFront caching). Throws on auth/network errors. */
export async function readS3Feed(s3: S3Client): Promise<NewsFeed> {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: NEWS_BUCKET, Key: FEED_KEY }));
    const body = await res.Body?.transformToString("utf8");
    if (!body) return { updated: "", stories: [] };
    return JSON.parse(body) as NewsFeed;
  } catch (err) {
    if (isMissingObject(err)) return { updated: "", stories: [] };
    throw err;
  }
}

/** Reads the private seen-item index from S3. Missing (or 403 when ListBucket is not granted) yields {}. */
export async function readS3Seen(s3: S3Client): Promise<Record<string, string>> {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: NEWS_BUCKET, Key: SEEN_KEY }));
    const body = await res.Body?.transformToString("utf8");
    if (!body) return {};
    return JSON.parse(body) as Record<string, string>;
  } catch (err) {
    if (isMissingObject(err) || isAccessDenied(err)) return {};
    throw err;
  }
}

export async function writeS3Feed(s3: S3Client, feed: NewsFeed): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: NEWS_BUCKET,
      Key: FEED_KEY,
      Body: `${JSON.stringify(feed)}\n`,
      ContentType: "application/json",
      CacheControl: "public, max-age=300",
    }),
  );
}

export async function writeS3Seen(s3: S3Client, seen: Record<string, string>): Promise<void> {
  await s3.send(
    new PutObjectCommand({
      Bucket: NEWS_BUCKET,
      Key: SEEN_KEY,
      Body: `${JSON.stringify(seen, null, 1)}\n`,
      ContentType: "application/json",
      CacheControl: "no-store",
    }),
  );
}
