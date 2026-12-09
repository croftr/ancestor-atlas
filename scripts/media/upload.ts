// Upload all media to AWS S3: images (public/images/), plus any un-uploaded narration,
// ambience, music, and video clips referenced by the app.
//   npm run media:upload [-- --dry-run] [-- --invalidate]
//   npm run upload [-- --dry-run] [-- --invalidate]
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run") || process.env.npm_config_dry_run === "true";
const invalidate = args.includes("--invalidate") || process.env.npm_config_invalidate === "true";

function run(label: string, script: string, extraArgs: string[]) {
  console.log(`\n=== ${label} ===`);
  const res = spawnSync(process.execPath, ["node_modules/tsx/dist/cli.mjs", script, ...extraArgs], {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1" },
  });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

const imageArgs = [...(dryRun ? ["--dry-run"] : []), ...(invalidate ? ["--invalidate"] : [])];
const audioArgs = dryRun ? ["--dry-run"] : [];

run("Images (public/images -> S3)", "scripts/images/upload.ts", imageArgs);
run("Audio & Video (narration, ambience, music, video -> S3)", "scripts/audio/upload.ts", audioArgs);

console.log(dryRun ? "\nDry run complete." : "\n✓ All media uploaded to AWS S3.");
