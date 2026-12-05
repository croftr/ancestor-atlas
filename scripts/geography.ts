// Builds the curated physical geography GeoJSON layers for the globe:
//   npm run data:geography
// Reads:
//   data/basemap/geography.yaml
//   data/raw/basemap/ne_10m_rivers_lake_centerlines.geojson  (downloaded from Natural Earth if missing)
//   data/raw/basemap/ne_10m_lakes.geojson                    (downloaded from Natural Earth if missing)
// Writes (committed; outside data:build and its fingerprint):
//   public/data/basemap/rivers.geojson   curated rivers with geological time windows & tiers
//   public/data/basemap/lakes.geojson    curated natural lakes (zero artificial reservoirs)
//   public/data/basemap/labels.geojson   seas, oceans, straits, lakes, mountain ranges, rifts, plateaus & Ice Age landmarks
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import YAML from "yaml";

const RAW = "data/raw/basemap";
const OUT = "public/data/basemap";
const NE_BASE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson";

type Pt = [number, number];

interface RiverSpec {
  id: string;
  name: string;
  rivernums: number[];
  tier: 1 | 2 | 3;
  start_year: number;
  end_year: number;
  min_sea_level?: number;
  note?: string;
}

interface LakeSpec {
  id: string;
  name: string;
  ne_names: string[];
  tier: 1 | 2 | 3;
  start_year: number;
  end_year: number;
  min_sea_level?: number;
  note?: string;
}

interface LabelSpec {
  id: string;
  name: string;
  kind: string;
  tier: 1 | 2 | 3;
  at?: Pt;
  line?: Pt[];
  start_year: number;
  end_year: number;
  min_sea_level?: number;
  max_sea_level?: number;
  requires_ice?: boolean;
  note?: string;
}

interface GeographyConfig {
  rivers: RiverSpec[];
  lakes: LakeSpec[];
  seas: LabelSpec[];
  landforms: LabelSpec[];
  paleo_labels: LabelSpec[];
}

async function ensureRaw(filename: string): Promise<string> {
  mkdirSync(RAW, { recursive: true });
  const path = `${RAW}/${filename}`;
  if (existsSync(path)) return path;
  const url = `${NE_BASE}/${filename}`;
  console.log(`GET ${url}`);
  const res = await fetch(url, { headers: { "User-Agent": "ancestor-atlas-data-fetch/0.1 (hobby project)" } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  writeFileSync(path, Buffer.from(await res.arrayBuffer()));
  return path;
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

/** Douglas–Peucker simplification for an open polyline (in degrees). */
function simplifyLine(pts: Pt[], tol: number): Pt[] {
  if (pts.length <= 2) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = pts[a];
    const [bx, by] = pts[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let best = -1;
    let far = tol;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / len;
      if (d > far) {
        far = d;
        best = i;
      }
    }
    if (best > 0) {
      keep[best] = 1;
      stack.push([a, best], [best, b]);
    }
  }
  return pts.filter((_, i) => keep[i]).map(([x, y]) => [round3(x), round3(y)]);
}

/** Douglas–Peucker for a closed polygon ring. */
function simplifyRing(ring: Pt[], tol: number): Pt[] {
  if (ring.length <= 5) return ring.map(([x, y]) => [round3(x), round3(y)]);
  let split = 1;
  let far = -1;
  for (let i = 1; i < ring.length - 1; i++) {
    const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]);
    if (d > far) {
      far = d;
      split = i;
    }
  }
  const a = simplifyLine(ring.slice(0, split + 1), tol);
  const b = simplifyLine(ring.slice(split), tol);
  const out = [...a, ...b.slice(1)];
  if (out.length < 4) return ring.map(([x, y]) => [round3(x), round3(y)]);
  return out;
}

/** Two-pass Chaikin corner-cutting so curved river labels glide smoothly without meander kinks. */
function smoothLine(pts: Pt[]): Pt[] {
  let cur = pts;
  for (let pass = 0; pass < 2 && cur.length >= 3; pass++) {
    const next: Pt[] = [cur[0]];
    for (let i = 0; i + 1 < cur.length; i++) {
      const [x0, y0] = cur[i];
      const [x1, y1] = cur[i + 1];
      next.push([round3(0.75 * x0 + 0.25 * x1), round3(0.75 * y0 + 0.25 * y1)]);
      next.push([round3(0.25 * x0 + 0.75 * x1), round3(0.25 * y0 + 0.75 * y1)]);
    }
    next.push(cur[cur.length - 1]);
    cur = next;
  }
  return cur;
}

const lineLength = (pts: Pt[]) => {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return len;
};

/** Greedily stitches touching river segments so curved MapLibre labels run cleanly along long channels. */
function stitchLines(lines: Pt[][], eps = 0.08): Pt[][] {
  const pool = lines.filter((l) => l.length >= 2).map((l) => l.slice());
  const near = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= eps;
  let merged = true;
  while (merged) {
    merged = false;
    outer: for (let i = 0; i < pool.length; i++) {
      const a = pool[i];
      for (let j = i + 1; j < pool.length; j++) {
        const b = pool[j];
        if (near(a[a.length - 1], b[0])) {
          pool[i] = [...a, ...b.slice(1)];
          pool.splice(j, 1);
          merged = true;
          break outer;
        }
        if (near(b[b.length - 1], a[0])) {
          pool[i] = [...b, ...a.slice(1)];
          pool.splice(j, 1);
          merged = true;
          break outer;
        }
        if (near(a[a.length - 1], b[b.length - 1])) {
          pool[i] = [...a, ...b.slice(0, -1).reverse()];
          pool.splice(j, 1);
          merged = true;
          break outer;
        }
        if (near(a[0], b[0])) {
          pool[i] = [...b.slice(1).reverse(), ...a];
          pool.splice(j, 1);
          merged = true;
          break outer;
        }
      }
    }
  }
  return pool;
}

function extractLines(g: GeoJSON.Geometry): Pt[][] {
  if (g.type === "LineString") return [g.coordinates as Pt[]];
  if (g.type === "MultiLineString") return g.coordinates as Pt[][];
  return [];
}

function extractPolys(g: GeoJSON.Geometry): Pt[][][] {
  if (g.type === "Polygon") return [g.coordinates as Pt[][]];
  if (g.type === "MultiPolygon") return g.coordinates as Pt[][][];
  return [];
}

function ringArea(r: Pt[]): number {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]);
  return Math.abs(s / 2);
}

/** Area-weighted bounding-box centre of the largest polygon (good label anchor for lakes). */
function lakeAnchor(polys: Pt[][][]): Pt {
  let best = polys[0][0];
  let bestA = -1;
  for (const p of polys) {
    const a = ringArea(p[0]);
    if (a > bestA) {
      bestA = a;
      best = p[0];
    }
  }
  // Signed-area centroid of the outer ring.
  let cx = 0;
  let cy = 0;
  let a2 = 0;
  for (let i = 0; i + 1 < best.length; i++) {
    const [x0, y0] = best[i];
    const [x1, y1] = best[i + 1];
    const cross = x0 * y1 - x1 * y0;
    a2 += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (Math.abs(a2) > 1e-9) return [round3(cx / (3 * a2)), round3(cy / (3 * a2))];
  const xs = best.map((p) => p[0]);
  const ys = best.map((p) => p[1]);
  return [round3((Math.min(...xs) + Math.max(...xs)) / 2), round3((Math.min(...ys) + Math.max(...ys)) / 2)];
}

const riversPath = await ensureRaw("ne_10m_rivers_lake_centerlines.geojson");
const lakesPath = await ensureRaw("ne_10m_lakes.geojson");

const neRivers = JSON.parse(readFileSync(riversPath, "utf8")) as GeoJSON.FeatureCollection;
const neLakes = JSON.parse(readFileSync(lakesPath, "utf8")) as GeoJSON.FeatureCollection;
const config = YAML.parse(readFileSync("data/basemap/geography.yaml", "utf8")) as GeographyConfig;

// Index Natural Earth rivers by rivernum (excluding lake centerlines).
const byRivernum = new Map<number, Pt[][]>();
for (const f of neRivers.features) {
  if (f.properties?.featurecla === "Lake Centerline") continue;
  const rn = Number(f.properties?.rivernum);
  if (!Number.isFinite(rn)) continue;
  const lines = extractLines(f.geometry).filter((l) => l.length >= 2 && l.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1])));
  if (!lines.length) continue;
  const list = byRivernum.get(rn) ?? byRivernum.set(rn, []).get(rn)!;
  list.push(...lines);
}

const riverFeatures: GeoJSON.Feature[] = [];
const labelFeatures: GeoJSON.Feature[] = [];
for (const r of config.rivers) {
  const parts: Pt[][] = [];
  for (const rn of r.rivernums) {
    const found = byRivernum.get(rn);
    if (!found) throw new Error(`river ${r.id}: Natural Earth rivernum ${rn} not found`);
    parts.push(...found);
  }
  const stitched = stitchLines(parts);
  const crisp = stitched.map((l) => simplifyLine(l, 0.025)).filter((l) => l.length >= 2);
  if (!crisp.length) throw new Error(`river ${r.id}: no geometry after stitching`);
  const geometry: GeoJSON.Geometry =
    crisp.length === 1
      ? { type: "LineString", coordinates: crisp[0] }
      : { type: "MultiLineString", coordinates: crisp };
  const baseProps = {
    id: r.id,
    name: r.name,
    tier: r.tier,
    start_year: r.start_year,
    end_year: r.end_year,
    ...(r.min_sea_level !== undefined && { min_sea_level: r.min_sea_level }),
  };
  riverFeatures.push({
    type: "Feature",
    properties: baseProps,
    geometry,
  });
  // Emit a gently smoothed label spine along the longest continuous channel so MapLibre places
  // curved river labels reliably even on tightly meandering rivers (Tigris, Euphrates, Danube).
  const main = stitched.slice().sort((a, b) => lineLength(b) - lineLength(a))[0];
  const labelSpine = smoothLine(simplifyLine(main, 0.22));
  labelFeatures.push({
    type: "Feature",
    properties: { ...baseProps, id: `${r.id}-label`, kind: "river-label" },
    geometry: { type: "LineString", coordinates: labelSpine },
  });
}

// Index Natural Earth natural lakes (strictly excluding artificial reservoirs and dammed lakes).
const byLakeName = new Map<string, Pt[][][]>();
for (const f of neLakes.features) {
  const p = f.properties ?? {};
  if (p.featurecla === "Reservoir" || p.dam_name) continue;
  const n = String(p.name_en || p.name || "").trim();
  if (!n) continue;
  const polys = extractPolys(f.geometry);
  if (!polys.length) continue;
  const list = byLakeName.get(n) ?? byLakeName.set(n, []).get(n)!;
  list.push(...polys);
}

const lakeFeatures: GeoJSON.Feature[] = [];

for (const l of config.lakes) {
  const polys: Pt[][][] = [];
  for (const neName of l.ne_names) {
    const found = byLakeName.get(neName);
    if (!found) throw new Error(`lake ${l.id}: Natural Earth natural lake "${neName}" not found`);
    polys.push(...found);
  }
  const simplified = polys.map((poly) => poly.map((ring) => simplifyRing(ring, 0.015)));
  const props = {
    id: l.id,
    name: l.name,
    tier: l.tier,
    start_year: l.start_year,
    end_year: l.end_year,
    ...(l.min_sea_level !== undefined && { min_sea_level: l.min_sea_level }),
  };
  lakeFeatures.push({
    type: "Feature",
    properties: props,
    geometry: { type: "MultiPolygon", coordinates: simplified },
  });
  // Place Great Lakes label in the middle of the five lakes; otherwise anchor on the largest polygon.
  const anchor: Pt = l.id === "great-lakes" ? [-84.5, 45.2] : lakeAnchor(simplified);
  labelFeatures.push({
    type: "Feature",
    properties: { ...props, kind: "lake" },
    geometry: { type: "Point", coordinates: anchor },
  });
}

function addLabels(list: LabelSpec[]) {
  for (const item of list) {
    const props = {
      id: item.id,
      name: item.name,
      kind: item.kind,
      tier: item.tier,
      start_year: item.start_year,
      end_year: item.end_year,
      ...(item.min_sea_level !== undefined && { min_sea_level: item.min_sea_level }),
      ...(item.max_sea_level !== undefined && { max_sea_level: item.max_sea_level }),
      ...(item.requires_ice !== undefined && { requires_ice: item.requires_ice }),
    };
    if (item.line) {
      labelFeatures.push({
        type: "Feature",
        properties: props,
        geometry: { type: "LineString", coordinates: item.line },
      });
    } else if (item.at) {
      labelFeatures.push({
        type: "Feature",
        properties: props,
        geometry: { type: "Point", coordinates: item.at },
      });
    } else {
      throw new Error(`label ${item.id}: needs either 'at' or 'line'`);
    }
  }
}

addLabels(config.seas);
addLabels(config.landforms);
addLabels(config.paleo_labels);

mkdirSync(OUT, { recursive: true });
const writeFC = (name: string, features: GeoJSON.Feature[]) => {
  const json = JSON.stringify({ type: "FeatureCollection", features });
  writeFileSync(`${OUT}/${name}`, json);
  console.log(`Wrote ${OUT}/${name}: ${features.length} features (${(json.length / 1024).toFixed(1)} KB)`);
};

writeFC("rivers.geojson", riverFeatures);
writeFC("lakes.geojson", lakeFeatures);
writeFC("labels.geojson", labelFeatures);
