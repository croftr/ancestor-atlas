// Sync public/images/ to the media S3 bucket under images/:
//   npm run images:upload [-- --dry-run] [-- --invalidate]
// Uses `aws s3 sync` (only uploads new or changed files). Sets 24h cache headers matching
// vercel.json so replaced illustrations refresh cleanly; pass --invalidate to flush CloudFront immediately.
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { extname, join } from "node:path";
import { BUCKET, REGION } from "../audio/encode.ts";

const CLOUDFRONT_ID = "E16IAX4YGRRCPZ";
const CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";
const SRC_DIR = "public/images";
const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

const dryRun = process.argv.includes("--dry-run") || process.env.npm_config_dry_run === "true";
const invalidate = process.argv.includes("--invalidate") || process.env.npm_config_invalidate === "true";

// Collect distinct extensions present so each gets an explicit Content-Type
// (Windows MIME tables often lack .webp and would upload it as binary/octet-stream).
const exts = new Set<string>();
function walk(dir: string) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else exts.add(extname(entry.name).toLowerCase());
  }
}
walk(SRC_DIR);

for (const ext of [...exts].sort()) {
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) {
    console.error(`✗ Unsupported extension ${ext} in ${SRC_DIR}`);
    process.exit(1);
  }
  const args = [
    "s3",
    "sync",
    SRC_DIR,
    `s3://${BUCKET}/images`,
    "--region",
    REGION,
    "--cache-control",
    CACHE_CONTROL,
    "--content-type",
    contentType,
    "--exclude",
    "*",
    "--include",
    `*${ext}`,
    ...(dryRun ? ["--dryrun"] : ["--only-show-errors"]),
  ];
  console.log(`${dryRun ? "[dry-run] " : ""}Syncing *${ext} (${contentType}) → s3://${BUCKET}/images/`);
  execFileSync("aws", args, { stdio: "inherit" });
}

if (invalidate) {
  if (dryRun) {
    console.log(`[dry-run] Would invalidate CloudFront ${CLOUDFRONT_ID} path /images/*`);
  } else {
    console.log(`Invalidating CloudFront ${CLOUDFRONT_ID} /images/*...`);
    execFileSync(
      "aws",
      ["cloudfront", "create-invalidation", "--distribution-id", CLOUDFRONT_ID, "--paths", "/images/*"],
      { stdio: "inherit" },
    );
  }
}

console.log(dryRun ? "Dry run complete." : "✓ Images synced to S3.");
