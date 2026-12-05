import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { geoFilter, paleoStateAt, type PaleoState } from "./geography";
import type { PaleoIndex } from "./paleo";

/** Minimal evaluator for the MapLibre filter expressions returned by geoFilter. */
function evalFilter(expr: unknown, props: Record<string, unknown>): boolean {
  if (!Array.isArray(expr)) return Boolean(expr);
  const [op, ...args] = expr;
  const val = (x: unknown): unknown => {
    if (!Array.isArray(x)) return x;
    if (x[0] === "get") return props[x[1] as string];
    if (x[0] === "literal") return x[1];
    return evalFilter(x, props);
  };
  switch (op) {
    case "all": return args.every((a) => evalFilter(a, props));
    case "any": return args.some((a) => evalFilter(a, props));
    case "!": return !evalFilter(args[0], props);
    case "has": return Object.prototype.hasOwnProperty.call(props, args[0] as string) && props[args[0] as string] !== undefined;
    case "==": return val(args[0]) === val(args[1]);
    case "!=": return val(args[0]) !== val(args[1]);
    case "<=": return Number(val(args[0])) <= Number(val(args[1]));
    case ">=": return Number(val(args[0])) >= Number(val(args[1]));
    case "in": return (val(args[1]) as unknown[]).includes(val(args[0]));
    default: throw new Error(`unsupported filter op: ${String(op)}`);
  }
}

const rivers = JSON.parse(readFileSync("public/data/basemap/rivers.geojson", "utf8")) as GeoJSON.FeatureCollection;
const lakes = JSON.parse(readFileSync("public/data/basemap/lakes.geojson", "utf8")) as GeoJSON.FeatureCollection;
const labels = JSON.parse(readFileSync("public/data/basemap/labels.geojson", "utf8")) as GeoJSON.FeatureCollection;

const findById = (fc: GeoJSON.FeatureCollection, id: string) => {
  const f = fc.features.find((x) => x.properties?.id === id);
  if (!f) throw new Error(`missing feature ${id}`);
  return f.properties as Record<string, unknown>;
};

describe("physical geography data", () => {
  it("includes Black Sea, Tigris, Euphrates, Nile, and Ice Age landmarks", () => {
    expect(findById(labels, "black-sea").name).toBe("Black Sea");
    expect(findById(rivers, "tigris").name).toBe("Tigris");
    expect(findById(rivers, "euphrates").name).toBe("Euphrates");
    expect(findById(rivers, "nile").name).toBe("Nile");
    expect(findById(labels, "doggerland").name).toBe("Doggerland");
    expect(findById(labels, "beringia").name).toBe("Beringia");
  });

  it("has valid geological time windows and tiers on every feature", () => {
    for (const fc of [rivers, lakes, labels]) {
      for (const f of fc.features) {
        const p = f.properties as Record<string, unknown>;
        expect(typeof p.start_year).toBe("number");
        expect(typeof p.end_year).toBe("number");
        expect(Number(p.start_year)).toBeLessThanOrEqual(Number(p.end_year));
        expect([1, 2, 3]).toContain(p.tier);
      }
    }
  });

  it("has self-hosted PBF glyph ranges for every character in every label", () => {
    const fonts = ["Noto Sans Medium", "Noto Sans Italic"];
    const names = [
      ...rivers.features.map((f) => String(f.properties?.name ?? "")),
      ...labels.features.map((f) => String(f.properties?.name ?? "")),
    ];
    const needed = new Set<string>();
    for (const n of names) {
      for (const ch of n) {
        const lo = Math.floor(ch.codePointAt(0)! / 256) * 256;
        needed.add(`${lo}-${lo + 255}`);
      }
    }
    for (const font of fonts) {
      for (const range of needed) {
        expect(existsSync(`public/fonts/${font}/${range}.pbf`), `missing ${font}/${range}.pbf`).toBe(true);
      }
    }
  });
});

describe("geoFilter time and paleo gating", () => {
  const holocene: PaleoState = { on: true, seaLevel: -1, ice: true };
  const lgm: PaleoState = { on: true, seaLevel: -120, ice: true };
  const midPleistoceneLow: PaleoState = { on: true, seaLevel: -90, ice: false };
  const miocene: PaleoState = { on: true, seaLevel: null, ice: false };
  const paleoOff: PaleoState = { on: false, seaLevel: null, ice: false };

  it("shows Tigris & Euphrates in deep time and Holocene, while gating post-glacial rivers to the Holocene", () => {
    const tigris = findById(rivers, "tigris");
    const euphrates = findById(rivers, "euphrates");
    const rhine = findById(rivers, "rhine");
    const volga = findById(rivers, "volga");

    expect(evalFilter(geoFilter(-3000, holocene), tigris)).toBe(true);
    expect(evalFilter(geoFilter(-3000, holocene), euphrates)).toBe(true);
    expect(evalFilter(geoFilter(-3000, holocene), rhine)).toBe(true);
    expect(evalFilter(geoFilter(-3000, holocene), volga)).toBe(true);

    // At 20,000 BCE (LGM): ancient Mesopotamian rivers stay on; post-glacial Rhine & Volga hide.
    expect(evalFilter(geoFilter(-20000, lgm), tigris)).toBe(true);
    expect(evalFilter(geoFilter(-20000, lgm), euphrates)).toBe(true);
    expect(evalFilter(geoFilter(-20000, lgm), rhine)).toBe(false);
    expect(evalFilter(geoFilter(-20000, lgm), volga)).toBe(false);
  });

  it("swaps shallow seas for Ice Age shelves & ice sheets during glacial lowstands", () => {
    const persianGulf = findById(labels, "persian-gulf");
    const northSea = findById(labels, "north-sea");
    const blackSea = findById(labels, "black-sea");
    const doggerland = findById(labels, "doggerland");
    const laurentide = findById(labels, "laurentide-ice-sheet");

    // Holocene (2500 BCE): modern seas on, Doggerland & Laurentide off.
    expect(evalFilter(geoFilter(-2500, holocene, ["sea", "strait"]), persianGulf)).toBe(true);
    expect(evalFilter(geoFilter(-2500, holocene, ["sea", "strait"]), northSea)).toBe(true);
    expect(evalFilter(geoFilter(-2500, holocene, ["sea", "strait"]), blackSea)).toBe(true);
    expect(evalFilter(geoFilter(-2500, holocene, ["paleo-land"]), doggerland)).toBe(false);
    expect(evalFilter(geoFilter(-2500, holocene, ["paleo-ice"]), laurentide)).toBe(false);

    // LGM (20,000 BCE, -120 m, ice): shallow seas hide, Black Sea stays, Doggerland & Laurentide show.
    expect(evalFilter(geoFilter(-20000, lgm, ["sea", "strait"]), persianGulf)).toBe(false);
    expect(evalFilter(geoFilter(-20000, lgm, ["sea", "strait"]), northSea)).toBe(false);
    expect(evalFilter(geoFilter(-20000, lgm, ["sea", "strait"]), blackSea)).toBe(true);
    expect(evalFilter(geoFilter(-20000, lgm, ["paleo-land"]), doggerland)).toBe(true);
    expect(evalFilter(geoFilter(-20000, lgm, ["paleo-ice"]), laurentide)).toBe(true);

    // Mid-Pleistocene lowstand (250 ka, -90 m, no ice polygons): Doggerland shows, ice sheet labels stay off.
    expect(evalFilter(geoFilter(-250000, midPleistoceneLow, ["paleo-land"]), doggerland)).toBe(true);
    expect(evalFilter(geoFilter(-250000, midPleistoceneLow, ["paleo-ice"]), laurentide)).toBe(false);

    // With paleo switched off at LGM: modern seas stay, paleo labels hide.
    expect(evalFilter(geoFilter(-20000, paleoOff, ["sea", "strait"]), northSea)).toBe(true);
    expect(evalFilter(geoFilter(-20000, paleoOff, ["paleo-land"]), doggerland)).toBe(false);
  });

  it("hides the Mediterranean Sea during the Messinian Salinity Crisis (~5.96–5.33 Ma)", () => {
    const med = findById(labels, "mediterranean-sea");
    expect(evalFilter(geoFilter(-5_800_000, miocene, ["sea", "strait"]), med)).toBe(false);
    expect(evalFilter(geoFilter(-5_000_000, miocene, ["sea", "strait"]), med)).toBe(true);
  });

  it("resolves paleoStateAt from the paleo index", () => {
    const index: PaleoIndex = {
      snapshots: { "gowan-200": { sea_level: -120, ice: true } },
      ranges: [[18.75, 21.25, "gowan-200"]],
      sources: [],
    };
    expect(paleoStateAt(index, -18050, true)).toEqual({ on: true, seaLevel: -120, ice: true });
    expect(paleoStateAt(index, -18050, false)).toEqual({ on: false, seaLevel: null, ice: false });
    expect(paleoStateAt(index, -2_000_000, true)).toEqual({ on: true, seaLevel: null, ice: false });
  });
});
