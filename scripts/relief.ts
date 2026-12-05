// Builds the shaded relief and subtle bathymetry raster tiles from ETOPO 2022 (data/raw/paleo/etopo-6min.i16):
//   npm run data:relief
// Writes committed WebP XYZ tiles (512x512, z0–z3 = 85 tiles per set, ~1 MB total; outside data:build):
//   public/data/basemap/relief/land/{z}/{x}/{y}.webp   monochrome-alpha shaded mountain/plateau relief (land only)
//   public/data/basemap/relief/ocean/{z}/{x}/{y}.webp  subtle continental-shelf & abyssal bathymetry (drawn under land)
//
// Because both sets are neutral light/shadow alpha layers, they composite cleanly over all five basemap themes
// (dusk, atlas, natural, slate, night) without imposing modern vegetation or climate colours.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const RAW = "data/raw/paleo/etopo-6min.i16";
const OUT_LAND = "public/data/basemap/relief/land";
const OUT_OCEAN = "public/data/basemap/relief/ocean";

// ETOPO 2022 at 0.1°: row 0 = -89.95°S, row 1799 = +89.95°N; col 0 = -179.95°W, col 3599 = +179.95°E.
const W = 3600;
const H = 1800;
const TILE = 512;
const LAND_MAX_Z = 3;  // 8 * 512 = 4096 px wide at z3, matching ETOPO's 3600 px native resolution
const OCEAN_MAX_Z = 2; // 4 * 512 = 2048 px wide at z2: soft bathymetry needs fewer tiles

const etopo = new Int16Array(readFileSync(RAW).buffer.slice(0));
if (etopo.length !== W * H) throw new Error(`unexpected ETOPO length: ${etopo.length}`);

// Mild 3x3 Gaussian blur on land/ocean separately (only smoothing small grid noise while keeping major ridges sharp).
const smooth = new Float32Array(W * H);
for (let r = 0; r < H; r++) {
  const r0 = Math.max(0, r - 1);
  const r2 = Math.min(H - 1, r + 1);
  for (let c = 0; c < W; c++) {
    const c0 = (c - 1 + W) % W;
    const c2 = (c + 1) % W;
    const v =
      etopo[r0 * W + c0] + 2 * etopo[r0 * W + c] + etopo[r0 * W + c2] +
      2 * etopo[r * W + c0] + 4 * etopo[r * W + c] + 2 * etopo[r * W + c2] +
      etopo[r2 * W + c0] + 2 * etopo[r2 * W + c] + etopo[r2 * W + c2];
    smooth[r * W + c] = v / 16;
  }
}

// Precompute global land-relief and ocean-bathymetry RGBA grids at ETOPO resolution.
const landRgba = new Uint8Array(W * H * 4);
const oceanRgba = new Uint8Array(W * H * 4);

const DEG_M = 111_320;
const CELL_DEG = 0.1;
// NW illumination (azimuth 315°, altitude 42°): classic Swiss/atlas cartographic lighting.
const AZ = (315 * Math.PI) / 180;
const ALT = (42 * Math.PI) / 180;
const LX = Math.sin(AZ) * Math.cos(ALT); // east component (-0.525)
const LY = Math.cos(AZ) * Math.cos(ALT); // north component (+0.525)
const LZ = Math.sin(ALT);                // up component (+0.669)
const FLAT = LZ;                         // hillshade value on perfectly flat ground

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

for (let r = 0; r < H; r++) {
  const latDeg = -89.95 + r * CELL_DEG;
  const latRad = (latDeg * Math.PI) / 180;
  // Clamp cos(lat) near the poles so polar slopes don't blow up.
  const dx = Math.max(0.15, Math.cos(latRad)) * DEG_M * CELL_DEG;
  const dy = DEG_M * CELL_DEG;
  const rS = Math.max(0, r - 1);
  const rN = Math.min(H - 1, r + 1);

  for (let c = 0; c < W; c++) {
    const cW = (c - 1 + W) % W;
    const cE = (c + 1) % W;
    const i = r * W + c;
    const elev = etopo[i];

    // Horn's 3x3 gradient on smoothed elevation (positive x = east, positive y = north).
    const zSW = smooth[rS * W + cW], zS = smooth[rS * W + c], zSE = smooth[rS * W + cE];
    const zW = smooth[r * W + cW],                             zE = smooth[r * W + cE];
    const zNW = smooth[rN * W + cW], zN = smooth[rN * W + c], zNE = smooth[rN * W + cE];
    const dzdx = (zNE + 2 * zE + zSE - (zNW + 2 * zW + zSW)) / (8 * dx);
    const dzdy = (zNW + 2 * zN + zNE - (zSW + 2 * zS + zSE)) / (8 * dy);

    // --- Land relief ---
    // Feather lowlands (0..90 m) to 0 alpha so tiny coastline differences between ETOPO 0.1°
    // and Natural Earth 1:50m never bleed shadows into the ocean.
    if (elev > 10) {
      const zExag = 16;
      const sx = dzdx * zExag;
      const sy = dzdy * zExag;
      const invLen = 1 / Math.hypot(sx, sy, 1);
      // Surface normal n = (-sx, -sy, 1) * invLen
      const shade = (-sx * LX - sy * LY + LZ) * invLen;
      const delta = shade - FLAT; // > 0 sunlit, < 0 shadowed
      const coastFade = smoothstep(10, 140, elev);
      // Subtle high-elevation ridge/plateau lift (helps Tibet, Andes, Ethiopian Highlands, East African Rift shoulders).
      const plateauLift = smoothstep(900, 4800, elev) * 0.24;

      let cr = 0, cg = 0, cb = 0, a = 0;
      if (delta >= 0) {
        // Sunlit slope: warm parchment white
        const s = Math.pow(clamp01(delta / (1 - FLAT)), 0.85);
        cr = 255; cg = 250; cb = 238;
        a = clamp01((s * 0.62 + plateauLift) * coastFade);
      } else {
        // Shadowed slope: cool deep slate (still softened slightly on very high plateaus)
        const s = Math.pow(clamp01(-delta / FLAT), 0.82);
        const net = s * 0.78 - plateauLift * 0.3;
        if (net >= 0) {
          cr = 12; cg = 18; cb = 30;
          a = clamp01(net * coastFade);
        } else {
          cr = 255; cg = 250; cb = 238;
          a = clamp01(-net * coastFade);
        }
      }
      const p = i * 4;
      landRgba[p] = cr;
      landRgba[p + 1] = cg;
      landRgba[p + 2] = cb;
      landRgba[p + 3] = Math.round(a * 255);
    }

    // --- Ocean bathymetry (drawn UNDER land-fill & paleo-land) ---
    // Gentle light glow on continental shelves (-200..0 m) and soft shading on ocean ridges/trenches.
    if (elev < 0) {
      const shelf = 1 - smoothstep(-1000, -30, elev); // bright near shallow shelves (0..-300 m)
      const shallow = smoothstep(-400, -10, elev);    // 1 on continental shelf, 0 in deep ocean
      const zExag = 10;
      const sx = dzdx * zExag;
      const sy = dzdy * zExag;
      const invLen = 1 / Math.hypot(sx, sy, 1);
      const shade = (-sx * LX - sy * LY + LZ) * invLen;
      const delta = shade - FLAT;

      let cr = 0, cg = 0, cb = 0, a = 0;
      const lift = shallow * 0.32 + delta * 0.55 - shelf * 0.08;
      if (lift >= 0) {
        cr = 225; cg = 242; cb = 255;
        a = clamp01(lift);
      } else {
        cr = 5; cg = 12; cb = 24;
        a = clamp01(-lift * 1.15);
      }
      const p = i * 4;
      oceanRgba[p] = cr;
      oceanRgba[p + 1] = cg;
      oceanRgba[p + 2] = cb;
      oceanRgba[p + 3] = Math.round(a * 255);
    }
  }
}

/** Bilinear sample from premultiplied-safe RGBA global grid at (lon, lat). */
function sampleGrid(src: Uint8Array, lon: number, lat: number, dst: Uint8Array, di: number) {
  const fx = ((lon + 179.95) / CELL_DEG + W) % W;
  const fy = Math.max(0, Math.min(H - 1.0001, (lat + 89.95) / CELL_DEG));
  const x0 = Math.floor(fx);
  const x1 = (x0 + 1) % W;
  const y0 = Math.floor(fy);
  const y1 = Math.min(H - 1, y0 + 1);
  const tx = fx - x0;
  const ty = fy - y0;

  const w00 = (1 - tx) * (1 - ty);
  const w10 = tx * (1 - ty);
  const w01 = (1 - tx) * ty;
  const w11 = tx * ty;

  const p00 = (y0 * W + x0) * 4;
  const p10 = (y0 * W + x1) * 4;
  const p01 = (y1 * W + x0) * 4;
  const p11 = (y1 * W + x1) * 4;

  // Interpolate in premultiplied alpha space so transparent pixels never bleed black/white fringes.
  const a00 = src[p00 + 3] * w00;
  const a10 = src[p10 + 3] * w10;
  const a01 = src[p01 + 3] * w01;
  const a11 = src[p11 + 3] * w11;
  const aSum = a00 + a10 + a01 + a11;
  if (aSum < 0.5) {
    dst[di] = dst[di + 1] = dst[di + 2] = dst[di + 3] = 0;
    return;
  }
  dst[di] = Math.round((src[p00] * a00 + src[p10] * a10 + src[p01] * a01 + src[p11] * a11) / aSum);
  dst[di + 1] = Math.round((src[p00 + 1] * a00 + src[p10 + 1] * a10 + src[p01 + 1] * a01 + src[p11 + 1] * a11) / aSum);
  dst[di + 2] = Math.round((src[p00 + 2] * a00 + src[p10 + 2] * a10 + src[p01 + 2] * a01 + src[p11 + 2] * a11) / aSum);
  dst[di + 3] = Math.min(255, Math.round(aSum));
}

function writeWebpTile(rgba: Uint8Array, outPath: string, quality: number) {
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel", "error",
      "-f", "rawvideo",
      "-pix_fmt", "rgba",
      "-s", `${TILE}x${TILE}`,
      "-i", "pipe:0",
      "-c:v", "libwebp",
      "-quality", String(quality),
      outPath,
    ],
    { input: rgba, stdio: ["pipe", "ignore", "inherit"] },
  );
}

function buildPyramid(src: Uint8Array, outDir: string, maxZ: number, quality: number) {
  rmSync(outDir, { recursive: true, force: true });
  const buf = new Uint8Array(TILE * TILE * 4);
  let count = 0;
  for (let z = 0; z <= maxZ; z++) {
    const n = 1 << z;
    for (let x = 0; x < n; x++) {
      const dir = join(outDir, String(z), String(x));
      mkdirSync(dir, { recursive: true });
      for (let y = 0; y < n; y++) {
        // Precompute longitudes across tile columns and latitudes across tile rows (Web Mercator).
        const lons = new Float64Array(TILE);
        for (let px = 0; px < TILE; px++) {
          const u = (x + (px + 0.5) / TILE) / n;
          lons[px] = u * 360 - 180;
        }
        for (let py = 0; py < TILE; py++) {
          const v = (y + (py + 0.5) / TILE) / n;
          const lat = (Math.atan(Math.sinh(Math.PI * (1 - 2 * v))) * 180) / Math.PI;
          const rowOff = py * TILE * 4;
          for (let px = 0; px < TILE; px++) {
            sampleGrid(src, lons[px], lat, buf, rowOff + px * 4);
          }
        }
        writeWebpTile(buf, join(dir, `${y}.webp`), quality);
        count++;
      }
    }
  }
  return count;
}

function dirBytes(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    total += entry.isDirectory() ? dirBytes(p) : readFileSync(p).length;
  }
  return total;
}

console.log(`Building land shaded-relief tiles (z0–z${LAND_MAX_Z})...`);
const nLand = buildPyramid(landRgba, OUT_LAND, LAND_MAX_Z, 72);
console.log(`Wrote ${nLand} land relief tiles (${(dirBytes(OUT_LAND) / 1e6).toFixed(2)} MB)`);

console.log(`Building ocean bathymetry tiles (z0–z${OCEAN_MAX_Z})...`);
const nOcean = buildPyramid(oceanRgba, OUT_OCEAN, OCEAN_MAX_Z, 68);
console.log(`Wrote ${nOcean} ocean bathymetry tiles (${(dirBytes(OUT_OCEAN) / 1e6).toFixed(2)} MB)`);
