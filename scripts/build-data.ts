// Merge raw ingests + curated files into public/data/{entities.json, features.geojson, sources.json}.
// Pipeline: data/raw (fetched) -> data/curated (hand-edited) -> public/data (built).
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { parse as parseCsv } from "csv-parse/sync";
import { parse as parseYaml } from "yaml";
import { CATEGORIES, wikipediaUrl, type Category, type Entity, type ExtraImage, type FeatureProps, type Source } from "../src/types.ts";
import { civColors } from "./lib/colors.ts";
import { fingerprint, META_PATH } from "./lib/fingerprint.ts";
import { buildInputProblems, LOCK_PATH } from "./lib/raw-store.ts";
import { ingestCliopatria, simplifyGeometry } from "./ingest/cliopatria.ts";
import { readXronosSites, xronosFeatures } from "./ingest/xronos.ts";
import { readRoadCultureLabels, readRoadSites, roadFeatures, ROAD_CULTURE_SITES, ROAD_SITES } from "./ingest/road.ts";
import { distanceKm, siteStatus } from "./lib/qa.ts";
import { addAreas, regionAreas, regionAt, REGIONS, topRegion } from "./lib/regions.ts";

const OUT = "public/data";
const CURATED = "data/curated";
const CIV_BUDGET_BYTES = 3_000_000;

interface MatchRules {
  names?: string[];
  cliopatria_name_regex?: string;
  wikidata?: string[];
  cliopatria_member_of?: string[];
}
interface CuratedEntity extends Partial<Entity> {
  id: string;
  match_children?: MatchRules;
  candidate_keywords?: string[];
  exclude?: boolean;
}
type Geometry = { type: string; coordinates: unknown };
interface OutFeature {
  props: FeatureProps;
  geometry: Geometry;
}

const fail = (msg: string): never => {
  console.error(`✗ ${msg}`);
  process.exit(1);
};

// ---------- raw inputs: the files read below must be the ones data/sources.lock.json names ----------
// (public/data's fingerprint counts the lock, so a build from other raw files would claim to be fresh while not
// matching what any other machine builds). --ignore-lock turns the mismatch into a warning, for side builds.
{
  const { errors, warnings } = buildInputProblems();
  for (const w of warnings) console.warn(`! ${w}`);
  if (errors.length) {
    const msg = `raw inputs differ from ${LOCK_PATH}:\n    ${errors.join("\n    ")}\n  npm run data:pull gets the locked files; npm run data:push -- <source> locks these ones instead`;
    if (process.argv.includes("--ignore-lock")) console.warn(`! ${msg}`);
    else fail(msg);
  }
}

// ---------- load curated ----------
const sources = new Map<string, Source>(
  (parseYaml(readFileSync(`${CURATED}/sources.yaml`, "utf8")) as Source[]).map((s) => [s.id, s]),
);
const curated = (parseYaml(readFileSync(`${CURATED}/entities.yaml`, "utf8")) as CuratedEntity[]) ?? [];
const curatedIds = new Set<string>();
for (const c of curated) {
  if (curatedIds.has(c.id)) fail(`entities.yaml: duplicate id ${c.id}`);
  curatedIds.add(c.id);
}

// ---------- registry + features ----------
const entities = new Map<string, Entity>();
const features: OutFeature[] = [];
const descriptionFromWikidata = new Set<string>();

// Curated point sites (species + culture): one Point feature per CSV row that has both coordinate and date evidence.
// A row still `recall` or `partial` is left out (when unsure, leave it out: Rob's call, 23 Oct 2026) and comes back by
// itself once its missing source is filled in; data/build/recall-queue.csv lists them. Ids keep counting every row,
// so leaving one out never renumbers the others (tours, routes and links name sites by id).
const num = (v: string | undefined) => (v === undefined || v === "" ? undefined : Number(v));
const unverified: string[] = [];
function loadSites(file: string, category: Category) {
  const path = `${CURATED}/${file}`;
  if (!existsSync(path)) return;
  const rows = parseCsv(readFileSync(path, "utf8"), { columns: true, skip_empty_lines: true }) as Record<string, string>[];
  const perEntity = new Map<string, number>();
  for (const [i, r] of rows.entries()) {
    const n = (perEntity.get(r.entity_id) ?? 0) + 1;
    perEntity.set(r.entity_id, n);
    if (siteStatus(r as { source_id: string }) !== "sourced") { unverified.push(`${r.entity_id}: ${r.label}`); continue; }
    const lat = Number(r.lat), lon = Number(r.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) fail(`${file} row ${i + 2}: bad coordinates`);
    const props: FeatureProps = {
      id: `${r.entity_id}@${n}`,
      entity_id: r.entity_id,
      category,
      start_year: Number(r.start_year),
      end_year: Number(r.end_year),
      source_id: r.source_id,
    };
    if (r.label) props.label = r.label;
    if (r.date_text) props.date_text = r.date_text;
    if (r.confidence) props.confidence = r.confidence as FeatureProps["confidence"];
    if (num(r.weight) !== undefined) props.weight = num(r.weight);
    if (r.source_ref) props.source_ref = r.source_ref;
    for (const k of ["wikidata", "coord_source", "date_source"] as const) if (r[k]) props[k] = r[k];
    features.push({ props, geometry: { type: "Point", coordinates: [lon, lat] } });
  }
}
loadSites("species-sites.csv", "species");
loadSites("culture-sites.csv", "culture");
if (unverified.length) console.log(`Left out ${unverified.length} curated sites still missing coordinate or date evidence (data/build/recall-queue.csv): ${unverified.join("; ")}`);

// Events (data/curated/events.yaml): one entity each, one Point feature per place.
interface CuratedEvent {
  id: string;
  name: string;
  year: number;
  start_year?: number;
  end_year?: number;
  date_text: string;
  description: string;
  related?: string[];
  wikipedia_url?: string;
  date_source?: string;
  image_url?: string;
  image_credit?: string;
  image_caption?: string;
  video?: { src: string; credit: string };
  extra_images?: ExtraImage[];
  media?: { kind: "video" | "audio"; src: string; title: string; credit: string }[];
  narration?: { src: string; credit: string; text_hash: string };
  /**
   * One globe point each. A place may carry its own dates (all of start_year, end_year and date_text, with the
   * date_source they come from) when its evidence is from another time than the event's; else it takes the event's.
   */
  places: {
    label: string;
    lat: number;
    lon: number;
    wikidata?: string;
    coord_source?: string;
    note?: string;
    start_year?: number;
    end_year?: number;
    date_text?: string;
    date_source?: string;
  }[];
}
const curatedEvents = existsSync(`${CURATED}/events.yaml`)
  ? ((parseYaml(readFileSync(`${CURATED}/events.yaml`, "utf8")) as CuratedEvent[]) ?? [])
  : [];
for (const ev of curatedEvents) {
  if (curatedIds.has(ev.id) || entities.has(ev.id)) fail(`events.yaml: duplicate id ${ev.id}`);
  const start = ev.start_year ?? ev.year;
  const end = ev.end_year ?? ev.year;
  if (!(start <= ev.year && ev.year <= end)) fail(`events.yaml: ${ev.id}: year ${ev.year} outside ${start}..${end}`);
  if (!ev.places?.length) fail(`events.yaml: ${ev.id}: needs at least one place`);
  entities.set(ev.id, {
    id: ev.id,
    name: ev.name,
    category: "event",
    start_year: start,
    end_year: end,
    year: ev.year,
    date_text: ev.date_text,
    description: ev.description,
    related_ids: ev.related,
    wikipedia_url: ev.wikipedia_url,
    image_url: ev.image_url,
    image_credit: ev.image_credit,
    image_caption: ev.image_caption,
    video: ev.video,
    extra_images: ev.extra_images?.length ? ev.extra_images : undefined,
    media: ev.media?.length ? ev.media : undefined,
    narration: ev.narration,
    source_ids: [],
  });
  ev.places.forEach((p, i) => {
    const coord_source = p.coord_source ?? (p.wikidata ? `wikidata:${p.wikidata}#P625` : undefined);
    // A place dated on its own needs its own date evidence: the event's source does not cover it.
    const dated = p.start_year !== undefined || p.end_year !== undefined || p.date_text !== undefined;
    if (dated && (p.start_year === undefined || p.end_year === undefined || !p.date_text))
      fail(`events.yaml: ${ev.id}: place ${p.label} needs start_year, end_year and date_text together`);
    if (dated && p.start_year! > p.end_year!) fail(`events.yaml: ${ev.id}: place ${p.label} starts after it ends`);
    const date_source = dated ? p.date_source : ev.date_source;
    const props: FeatureProps = {
      id: `${ev.id}@${i + 1}`,
      entity_id: ev.id,
      category: "event",
      start_year: dated ? p.start_year! : start,
      end_year: dated ? p.end_year! : end,
      label: p.label,
      date_text: dated ? p.date_text! : ev.date_text,
      // Sourced once both the place and the date are evidenced; otherwise flagged as unverified.
      source_id: coord_source && date_source ? "wikimedia" : "recall",
    };
    if (p.wikidata) props.wikidata = p.wikidata;
    if (coord_source) props.coord_source = coord_source;
    if (date_source) props.date_source = date_source;
    if (p.note) props.notes = p.note;
    features.push({ props, geometry: { type: "Point", coordinates: [p.lon, p.lat] } });
  });
}

// Cities (data/curated/cities.yaml): one entity each, one Point feature. A city belongs to one civilization or culture
// (`part_of`, which the eyebrow and the Cities page use) and may name others it was ruled by or grew out of (`related`).
// Its span is its whole life as a settlement, cut at 1 CE where the atlas ends (`date_text` says when it really ended).
interface CuratedCity {
  id: string;
  name: string;
  start_year: number;
  end_year: number;
  date_text: string;
  description: string;
  part_of: string;
  subtype?: string;
  related?: string[];
  /** Region on the Cities page; worked out from the point unless set here (one of REGIONS). */
  region?: string;
  wikipedia_url?: string;
  wikidata?: string;
  date_source?: string;
  lat: number;
  lon: number;
  coord_source?: string;
  note?: string;
  image_url?: string;
  image_credit?: string;
  image_caption?: string;
  video?: { src: string; credit: string };
  extra_images?: ExtraImage[];
  media?: { kind: "video" | "audio"; src: string; title: string; credit: string }[];
  narration?: { src: string; credit: string; text_hash: string };
}
const curatedCities = existsSync(`${CURATED}/cities.yaml`)
  ? ((parseYaml(readFileSync(`${CURATED}/cities.yaml`, "utf8")) as CuratedCity[]) ?? [])
  : [];
for (const c of curatedCities) {
  if (curatedIds.has(c.id) || entities.has(c.id)) fail(`cities.yaml: duplicate id ${c.id}`);
  if (!(c.start_year <= c.end_year)) fail(`cities.yaml: ${c.id}: starts after it ends`);
  if (c.end_year > 1) fail(`cities.yaml: ${c.id}: end_year ${c.end_year} is past 1 CE, where the atlas ends (cut it at 1; date_text says when it ended)`);
  if (!c.part_of) fail(`cities.yaml: ${c.id}: needs part_of (the civilization or culture it belongs to)`);
  if (!Number.isFinite(c.lat) || !Number.isFinite(c.lon)) fail(`cities.yaml: ${c.id}: bad coordinates`);
  const region = c.region ?? regionAt(c.lon, c.lat) ?? undefined;
  if (c.region && !REGIONS.includes(c.region)) fail(`cities.yaml: ${c.id}: unknown region "${c.region}" (one of: ${REGIONS.join(", ")})`);
  if (!region) console.warn(`! cities.yaml: ${c.id}: no region at its point; set region`);
  entities.set(c.id, {
    id: c.id,
    name: c.name,
    category: "city",
    start_year: c.start_year,
    end_year: c.end_year,
    date_text: c.date_text,
    description: c.description,
    part_of: c.part_of,
    subtype: c.subtype,
    region,
    related_ids: [...new Set([c.part_of, ...(c.related ?? [])])],
    wikidata: c.wikidata,
    wikipedia_url: c.wikipedia_url,
    image_url: c.image_url,
    image_credit: c.image_credit,
    image_caption: c.image_caption,
    video: c.video,
    extra_images: c.extra_images?.length ? c.extra_images : undefined,
    media: c.media?.length ? c.media : undefined,
    narration: c.narration,
    source_ids: [],
  });
  const coord_source = c.coord_source ?? (c.wikidata ? `wikidata:${c.wikidata}#P625` : undefined);
  const props: FeatureProps = {
    id: `${c.id}@1`,
    entity_id: c.id,
    category: "city",
    start_year: c.start_year,
    end_year: c.end_year,
    label: c.name,
    date_text: c.date_text,
    // Sourced once both the place and the date are evidenced; otherwise flagged as unverified.
    source_id: coord_source && c.date_source ? "wikimedia" : "recall",
  };
  if (c.wikidata) props.wikidata = c.wikidata;
  if (coord_source) props.coord_source = coord_source;
  if (c.date_source) props.date_source = c.date_source;
  if (c.note) props.notes = c.note;
  features.push({ props, geometry: { type: "Point", coordinates: [c.lon, c.lat] } });
}

// Culture sites from XRONOS radiocarbon dates (local copy only; see scripts/ingest/xronos.ts).
// A XRONOS site within 2 km of a curated site of the same entity is skipped: the curated row wins.
const xr = readXronosSites();
if (!xr) console.warn("! data/raw/xronos/data.csv missing: no XRONOS sites (download https://xronos.ch/data.csv by hand)");
else {
  const curatedPts = features.map((f) => ({ e: f.props.entity_id, c: f.geometry.coordinates as number[] }));
  let near = 0;
  for (const f of xronosFeatures(xr.sites)) {
    const [lon, lat] = f.geometry.coordinates;
    if (curatedPts.some((p) => p.e === f.props.entity_id && distanceKm(lat, lon, p.c[1], p.c[0]) < 2)) { near++; continue; }
    features.push(f);
  }
  const s = xr.stats;
  console.log(`XRONOS: ${s.labelled} labelled dates (${s.conflicting} with conflicting labels, ${s.noCoords} without coordinates, ${s.uncalibrated} not calibratable, ${s.duplicates} duplicate lab numbers, ${s.outOfWindow} outside the culture's sourced range, ${s.coarse} with whole-degree coordinates; ${s.countryMismatch} sites dropped for coordinates inconsistent with their country, ${s.merged} spelling variants merged, ${s.setAside} outlying end dates set aside) -> ${s.sites} sites, ${near} skipped as curated duplicates`);
  // Review list of the set-aside dates, for spot checks against the XRONOS records.
  const q = (x: string | number) => (/[",\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : String(x));
  const rows = xr.sites.flatMap((x) => (x.setAside ?? []).map((d) => {
    const kept = x.dates.map((k) => k.median - 1950);
    return [x.entity_id, x.site, x.country, d.labnr, d.bp, d.std, Math.round(d.median - 1950), Math.round(Math.max(...kept)), Math.round(Math.min(...kept)), x.dates.length, `https://xronos.ch/c14s/${d.recordId}`];
  }));
  mkdirSync("data/build", { recursive: true });
  writeFileSync("data/build/xronos-set-aside.csv", ["entity_id,site,country,labnr,bp,std,median_bce,kept_oldest_bce,kept_youngest_bce,kept_dates,record", ...rows.map((r) => r.map(q).join(","))].join("\n") + "\n");
  // Review list of sites dropped for coordinates that do not fit their stated country.
  writeFileSync("data/build/xronos-dropped-coords.csv", ["entity_id,site,country,lat,lon,dates,record", ...xr.dropped.map((x) =>
    [x.entity_id, x.site, x.country, x.lat, x.lon, x.dates.length, `https://xronos.ch/c14s/${x.dates[0].recordId}`].map(q).join(","))].join("\n") + "\n");
}

// Hominin fossil sites and Palaeolithic culture sites from ROAD (generated data/curated/road/sites.csv and
// culture-sites.csv; see scripts/ingest/road.ts). Added after XRONOS. A ROAD point within 2 km of a curated or XRONOS
// point of the same entity is not drawn; it is listed on the nearest such point's card instead ("Also recorded here in
// ROAD"), with its finds and cultures merged in.
const cultureLabels = readRoadCultureLabels();
for (const id of new Set(cultureLabels.values()))
  if (!curatedIds.has(id)) fail(`culture-labels.csv: road label maps to unknown entity ${id}`);
const existing = [...features];
for (const [path, category] of [[ROAD_SITES, "species"], [ROAD_CULTURE_SITES, "culture"]] as const) {
  const road = readRoadSites(path);
  if (!road) { console.warn(`! ${path} missing: no ROAD ${category} sites (npm run data:ingest:road)`); continue; }
  let attached = 0;
  for (const f of roadFeatures(road, cultureLabels, category)) {
    const [lon, lat] = f.geometry.coordinates;
    const near = existing
      .filter((p) => p.props.entity_id === f.props.entity_id)
      .map((p) => ({ p, d: distanceKm(lat, lon, (p.geometry.coordinates as number[])[1], (p.geometry.coordinates as number[])[0]) }))
      .filter((x) => x.d < 2)
      .sort((a, b) => a.d - b.d)[0]?.p;
    if (!near) { features.push(f); continue; }
    attached++;
    near.props.also_recorded = [near.props.also_recorded, `${f.props.label}: ${f.props.date_text}`].filter(Boolean).join(" | ");
    if (f.props.finds !== undefined) near.props.finds = (near.props.finds ?? 0) + f.props.finds;
    for (const k of ["cultures", "culture_ids"] as const) {
      const merged = [...new Set([...(near.props[k]?.split("; ") ?? []), ...(f.props[k]?.split("; ") ?? [])])];
      if (merged.length) near.props[k] = merged.join("; ");
    }
  }
  console.log(`ROAD ${category}: ${road.length} sites, ${attached} added to the card of a curated or XRONOS point within 2 km`);
}

// Civilizations from Cliopatria.
const wdPath = "data/raw/wikidata/descriptions.json";
const wdDescriptions: Record<string, string> = existsSync(wdPath) ? JSON.parse(readFileSync(wdPath, "utf8")) : {};
if (!existsSync(wdPath)) console.warn("! data/raw/wikidata/descriptions.json missing: using placeholder descriptions");

console.log("Ingesting Cliopatria ...");
const civ = ingestCliopatria();
const geoms = simplifyGeometry(civ.features);
const excluded = new Set(curated.filter((c) => c.exclude).map((c) => c.id));

for (const d of civ.entities) {
  if (excluded.has(d.id)) continue;
  const wd = d.wikidata ? wdDescriptions[d.wikidata] : undefined;
  if (wd) descriptionFromWikidata.add(d.id);
  entities.set(d.id, {
    id: d.id,
    name: d.name,
    category: "civilization",
    start_year: d.start_year,
    end_year: d.end_year,
    description: wd ? wd[0].toUpperCase() + wd.slice(1) + "." : "A polity recorded in the Cliopatria historical-geography database.",
    wikidata: d.wikidata,
    wikipedia_url: d.wikipedia_phrase ? wikipediaUrl(d.wikipedia_phrase) : undefined,
    source_ids: ["cliopatria"],
  });
}
let droppedGeom = 0;
for (const f of civ.features) {
  if (!entities.has(f.props.entity_id)) continue;
  const geometry = geoms.get(f.props.id);
  if (!geometry) droppedGeom++; // simplification collapsed it entirely
  else features.push({ props: f.props, geometry });
}
if (droppedGeom) console.warn(`! ${droppedGeom} civilization rows lost all geometry in simplification`);

// Curated entries: overlay on auto-created civs, define the rest.
for (const c of curated) {
  if (c.exclude) continue;
  const { match_children: _m, candidate_keywords: _k, exclude: _e, ...fields } = c;
  const existing = entities.get(c.id);
  if (c.group) {
    if (existing) fail(`group ${c.id} collides with a Cliopatria entity id`);
    entities.set(c.id, {
      category: "civilization",
      start_year: 0,
      end_year: 0,
      description: "",
      source_ids: [],
      name: c.name ?? c.id,
      ...fields,
      group: true,
    } as Entity);
  } else if (existing) {
    Object.assign(existing, fields);
    descriptionFromWikidata.delete(c.id);
    // A curated `wikidata` corrects a wrong Cliopatria link: take the description from the
    // corrected item unless one is written out here.
    if (c.wikidata && !c.description) {
      const wd = wdDescriptions[c.wikidata];
      if (wd) {
        existing.description = wd[0].toUpperCase() + wd.slice(1) + ".";
        descriptionFromWikidata.add(c.id);
      } else {
        existing.description = "A polity recorded in the Cliopatria historical-geography database.";
        console.warn(`! entities.yaml: ${c.id} -> ${c.wikidata} has no fetched description (run npm run data:fetch)`);
      }
    }
  } else if (c.category === "civilization") {
    console.warn(`! entities.yaml: ${c.id} overrides no Cliopatria entity (typo, or no longer present)`);
  } else {
    entities.set(c.id, { source_ids: [], ...fields } as Entity);
  }
}

// ---------- shared stand-in pictures (data/curated/picture-groups.yaml) ----------
interface PictureGroup {
  id: string;
  label: string;
  image_url: string;
  image_credit: string;
  image_caption?: string;
  video?: { src: string; credit: string };
  sound?: { src: string; credit: string };
  members: string[];
}
const pictureGroups = existsSync(`${CURATED}/picture-groups.yaml`)
  ? ((parseYaml(readFileSync(`${CURATED}/picture-groups.yaml`, "utf8")) as PictureGroup[]) ?? [])
  : [];
const inPictureGroup = new Map<string, string>();
for (const g of pictureGroups) {
  if (!g.image_url || !g.image_credit || !g.label) fail(`picture-groups.yaml: ${g.id} needs label, image_url and image_credit`);
  for (const m of g.members ?? []) {
    const e = entities.get(m);
    if (!e) fail(`picture-groups.yaml: ${g.id}: unknown entity ${m}`);
    if (inPictureGroup.has(m)) fail(`picture-groups.yaml: ${m} is in both ${inPictureGroup.get(m)} and ${g.id}`);
    inPictureGroup.set(m, g.id);
    e!.fallback_image = {
      url: g.image_url,
      credit: g.image_credit,
      label: g.label,
      caption: g.image_caption,
      video: g.video,
      sound: g.sound,
    };
  }
}

// ---------- hierarchy ----------
const groups = curated.filter((c) => c.group && !c.exclude);
for (const g of groups) {
  const rules = g.match_children ?? {};
  const regex = rules.cliopatria_name_regex ? new RegExp(rules.cliopatria_name_regex) : undefined;
  const names = new Set(rules.names ?? []);
  const wd = new Set(rules.wikidata ?? []);
  const members = new Set(rules.cliopatria_member_of ?? []);
  for (const d of civ.entities) {
    const e = entities.get(d.id);
    if (!e || e.group) continue;
    const hit =
      names.has(d.name) ||
      (regex?.test(d.name) ?? false) ||
      (d.wikidata !== undefined && wd.has(d.wikidata)) ||
      d.member_of.some((m) => members.has(m));
    if (!hit) continue;
    if (e.parent_id && e.parent_id !== g.id) fail(`${d.name} matches both ${e.parent_id} and ${g.id}`);
    e.parent_id = g.id;
  }
  for (const n of names)
    if (!civ.entities.some((d) => d.name === n)) console.warn(`! group ${g.id}: no Cliopatria polity named "${n}"`);
}
// Group spans are derived from children unless set explicitly in the yaml.
const children = new Map<string, Entity[]>();
for (const e of entities.values())
  if (e.parent_id) (children.get(e.parent_id) ?? children.set(e.parent_id, []).get(e.parent_id)!).push(e);
for (const g of groups) {
  const e = entities.get(g.id)!;
  const kids = children.get(g.id) ?? [];
  if (kids.length === 0) console.warn(`! group ${g.id} has no children`);
  if (g.start_year === undefined && kids.length) e.start_year = Math.min(...kids.map((k) => k.start_year));
  if (g.end_year === undefined && kids.length) e.end_year = Math.max(...kids.map((k) => k.end_year));
  e.source_ids = [...new Set(kids.flatMap((k) => k.source_ids))];
}

// ---------- colours ----------
const rootOf = (e: Entity): string => (e.parent_id ? rootOf(entities.get(e.parent_id)!) : e.id);
const featuresOf = new Map<string, OutFeature[]>();
for (const f of features) (featuresOf.get(f.props.entity_id) ?? featuresOf.set(f.props.entity_id, []).get(f.props.entity_id)!).push(f);
for (const e of entities.values()) {
  if (e.category !== "civilization") continue;
  const { color, line_color } = civColors(rootOf(e), e.id);
  e.color = color;
  for (const f of featuresOf.get(e.id) ?? []) Object.assign(f.props, { color, line_color });
}

// ---------- regions ----------
// Civilizations: where most of the territory lay over the whole history (scripts/lib/regions.ts),
// unless entities.yaml sets `region`. Groups take the combined territory of their members.
const civRegionAreas = new Map<string, Map<string, number>>();
for (const f of features) {
  if (f.props.category !== "civilization") continue;
  const areas = civRegionAreas.get(f.props.entity_id) ?? civRegionAreas.set(f.props.entity_id, new Map()).get(f.props.entity_id)!;
  addAreas(areas, regionAreas(f.geometry), Math.max(1, f.props.end_year - f.props.start_year + 1));
}
const mixedRegions: string[] = [];
for (const e of entities.values()) {
  if (e.category !== "civilization") continue;
  if (e.region) {
    if (!REGIONS.includes(e.region)) fail(`entities.yaml: ${e.id} has unknown region "${e.region}" (one of: ${REGIONS.join(", ")})`);
    continue;
  }
  const areas = new Map<string, number>();
  for (const id of e.group ? (children.get(e.id) ?? []).map((k) => k.id) : [e.id]) addAreas(areas, civRegionAreas.get(id) ?? new Map());
  const top = topRegion(areas);
  if (!top) {
    console.warn(`! ${e.id}: no region (territory all at sea or unmapped); set region in entities.yaml`);
    continue;
  }
  e.region = top.region;
  if (top.share < 0.5) mixedRegions.push(`${e.name} (${Math.round(top.share * 100)}% ${top.region})`);
}
if (mixedRegions.length)
  console.log(`  ${mixedRegions.length} civilizations have under half their territory in one region: ${mixedRegions.join("; ")}`);

// ---------- spans ----------
// Species/culture spans must cover every site window (bulk sources can extend what the curated rows give).
// An event keeps the span it states: a place dated on its own (a later example, say) does not stretch it. So does a city.
for (const f of features) {
  const e = entities.get(f.props.entity_id);
  if (!e || e.category === "civilization" || e.category === "event" || e.category === "city") continue;
  e.start_year = Math.min(e.start_year, f.props.start_year);
  e.end_year = Math.max(e.end_year, f.props.end_year);
}

// ---------- source ids ----------
// Species/culture sources come only from their sites (entities.yaml's source_ids would go stale as rows are sourced).
for (const e of entities.values()) if (e.category !== "civilization" && !e.group) e.source_ids = [];
for (const f of features) {
  const e = entities.get(f.props.entity_id);
  if (!e) fail(`feature ${f.props.id}: unknown entity ${f.props.entity_id}`);
  else if (!e.source_ids.includes(f.props.source_id)) e.source_ids.push(f.props.source_id);
  if (e && f.props.also_recorded && !e.source_ids.includes("road")) e.source_ids.push("road");
}
for (const id of descriptionFromWikidata) entities.get(id)!.source_ids.push("wikidata");
const usedSources = new Set([...entities.values()].flatMap((e) => e.source_ids));
for (const f of features) usedSources.add(f.props.source_id);
for (const id of usedSources) if (!sources.has(id)) fail(`unknown source id "${id}" (add it to sources.yaml)`);

// A city's part_of and related ids must name entities (a typo would quietly drop the link on its card).
for (const c of curatedCities)
  for (const r of new Set([c.part_of, ...(c.related ?? [])])) {
    const e = entities.get(r);
    if (!e) fail(`cities.yaml: ${c.id}: unknown entity ${r}`);
    else if (e.category === "city" || e.category === "event") fail(`cities.yaml: ${c.id}: ${r} is a ${e.category}; part_of and related name civilizations, cultures or species`);
  }

// ---------- write ----------
mkdirSync(OUT, { recursive: true });
const order = (c: Category) => CATEGORIES.indexOf(c);
features.sort(
  (a, b) => order(a.props.category) - order(b.props.category) || a.props.start_year - b.props.start_year || a.props.id.localeCompare(b.props.id),
);
const entityList = [...entities.values()].sort(
  (a, b) => order(a.category) - order(b.category) || a.start_year - b.start_year || a.id.localeCompare(b.id),
);
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

writeFileSync(`${OUT}/entities.json`, "[\n" + entityList.map((e) => JSON.stringify(clean(e))).join(",\n") + "\n]\n");
writeFileSync(
  `${OUT}/features.geojson`,
  '{"type":"FeatureCollection","features":[\n' +
    features.map((f) => JSON.stringify({ type: "Feature", properties: f.props, geometry: f.geometry })).join(",\n") +
    "\n]}\n",
);
writeFileSync(`${META_PATH}`, JSON.stringify({ inputs_hash: fingerprint().hash }) + "\n");
writeFileSync(`${OUT}/sources.json`, JSON.stringify([...usedSources].sort().map((id) => sources.get(id)), null, 1) + "\n");
// Every event, oldest first by best year: the Events and inventions tour stops at each (src/tours/tours.ts).
const eventIds = entityList.filter((e) => e.category === "event").sort((a, b) => (a.year ?? a.start_year) - (b.year ?? b.start_year)).map((e) => e.id);
writeFileSync("src/tours/event-ids.json", "[\n" + eventIds.map((id) => `  ${JSON.stringify(id)}`).join(",\n") + "\n]\n");

// ---------- report ----------
const kb = (p: string) => (statSync(p).size / 1024).toFixed(0) + " KB";
const civBytes = features.filter((f) => f.props.category === "civilization").reduce((n, f) => n + JSON.stringify(f).length, 0);
console.log(`\nWrote ${OUT}/ (entities.json ${kb(`${OUT}/entities.json`)}, features.geojson ${kb(`${OUT}/features.geojson`)}, sources.json)`);
for (const c of CATEGORIES)
  console.log(
    `  ${c}: ${entityList.filter((e) => e.category === c && !e.group).length} entities, ${features.filter((f) => f.props.category === c).length} features`,
  );
console.log(`  groups: ${entityList.filter((e) => e.group).map((g) => `${g.id} (${children.get(g.id)?.length ?? 0})`).join(", ")}`);
console.log(`  civilization geometry: ${(civBytes / 1e6).toFixed(2)} MB`);
if (civBytes > CIV_BUDGET_BYTES) console.warn(`! civilization data exceeds ${CIV_BUDGET_BYTES / 1e6} MB budget: lower SIMPLIFY_PERCENT`);
console.log(`  Cliopatria rows imported ${civ.stats.rows}; skipped ${civ.stats.composites} composite, ${civ.stats.relations} RELATION, ${civ.stats.late} after 1 CE`);

// Candidate names for curation: polities that look like they belong to a group but were not matched.
for (const g of groups.filter((c) => c.candidate_keywords)) {
  const kws = g.candidate_keywords!.map((k) => k.toLowerCase());
  const loose = civ.entities.filter((d) => {
    const e = entities.get(d.id);
    return e && !e.parent_id && kws.some((k) => d.name.toLowerCase().includes(k));
  });
  if (loose.length) console.log(`  unmatched candidates for ${g.id}: ${loose.map((d) => d.name).join(", ")}`);
}
