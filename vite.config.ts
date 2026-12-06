import { rmSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Images in public/images/ are synced to S3/CloudFront (`npm run images:upload`) and rewritten by
// `imageUrl()` in production, so omit dist/images/ to keep Vercel deployments small.
const omitDistImages = {
  name: "omit-dist-images",
  closeBundle() {
    rmSync("dist/images", { recursive: true, force: true });
  },
};

export default defineConfig({
  plugins: [react(), omitDistImages],
  // One stylesheet, in the order of src/styles.ts (the pages load lazily; per-chunk stylesheets would
  // change which rules win).
  build: { cssCodeSplit: false },
});
