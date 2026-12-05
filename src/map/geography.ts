import type { ExpressionSpecification, FilterSpecification, LayerSpecification, Map as MaplibreMap } from "maplibre-gl";
import type { BasemapTheme } from "../config";
import { snapshotAt, type PaleoIndex } from "./paleo";

/**
 * Physical geography layers (shaded relief, rivers, natural lakes, seas, mountain ranges, rifts,
 * and Ice Age landmarks). Built by scripts/relief.ts and scripts/geography.ts.
 *
 * Labels stay invisible at default opening/tour zoom (1.6–2.4) and fade in progressively as the
 * viewer zooms in. Features are filtered by geological time window and, when Ice Age coastlines
 * are on, by the active paleo snapshot's sea level and ice sheets.
 */

export interface PaleoState {
  /** Whether the Coastlines & ice sheets layer is switched on. */
  on: boolean;
  /** Sea level (m vs present) of the active paleo snapshot, or null when no snapshot applies. */
  seaLevel: number | null;
  /** Whether the active paleo snapshot carries grounded ice sheets (0–80 ka Gowan). */
  ice: boolean;
}

/** Resolves the active paleo state for `year` so physical labels stay in step with the coastlines. */
export function paleoStateAt(index: PaleoIndex | null, year: number, paleoOn: boolean): PaleoState {
  if (!index || !paleoOn) return { on: false, seaLevel: null, ice: false };
  const id = snapshotAt(index, year);
  const snap = id ? index.snapshots[id] : undefined;
  if (!snap) return { on: true, seaLevel: null, ice: false };
  return { on: true, seaLevel: snap.sea_level, ice: snap.ice };
}

/**
 * MapLibre filter for time- and paleo-gated physical features (`rivers.geojson`, `lakes.geojson`,
 * `labels.geojson`), optionally narrowed to specific `kinds`.
 */
export function geoFilter(year: number, paleo: PaleoState, kinds?: string[]): FilterSpecification {
  const conds: ExpressionSpecification[] = [
    ["<=", ["get", "start_year"], year],
    [">=", ["get", "end_year"], year],
  ];
  if (kinds && kinds.length === 1) conds.push(["==", ["get", "kind"], kinds[0]]);
  else if (kinds && kinds.length > 1) conds.push(["in", ["get", "kind"], ["literal", kinds]]);

  if (paleo.on && paleo.seaLevel !== null) {
    // Shallow seas & straits disappear when sea level drops below their sill.
    conds.push(["any", ["!", ["has", "min_sea_level"]], ["<=", ["get", "min_sea_level"], paleo.seaLevel]]);
    // Exposed shelves & ice sheets appear only when sea level is at or below their threshold.
    conds.push(["any", ["!", ["has", "max_sea_level"]], [">=", ["get", "max_sea_level"], paleo.seaLevel]]);
    // Ice sheet names require a snapshot that actually draws grounded ice (0–80 ka).
    if (!paleo.ice) conds.push(["!=", ["get", "requires_ice"], true]);
  } else {
    // Modern coastlines mode (or >798 ka): never show Ice Age shelf / ice-sheet labels.
    conds.push(["!", ["has", "max_sea_level"]]);
    conds.push(["!=", ["get", "requires_ice"], true]);
  }

  return ["all", ...conds];
}

export const GEO_RELIEF_OCEAN = "geo-relief-ocean";
export const GEO_RELIEF_LAND = "geo-relief-land";
export const GEO_LAKES_FILL = "geo-lakes-fill";
export const GEO_LAKES_LINE = "geo-lakes-line";
export const GEO_RIVERS_LINE = "geo-rivers-line";

export const GEO_LABEL_OCEANS = "geo-label-oceans";
export const GEO_LABEL_SEAS = "geo-label-seas";
export const GEO_LABEL_RANGES = "geo-label-ranges";
export const GEO_LABEL_PLATEAUS = "geo-label-plateaus";
export const GEO_LABEL_LAKES = "geo-label-lakes";
export const GEO_LABEL_RIVERS = "geo-label-rivers";
export const GEO_LABEL_PALEO_LAND = "geo-label-paleo-land";
export const GEO_LABEL_PALEO_ICE = "geo-label-paleo-ice";

/** All physical geography layers toggled together by the Settings switch. */
export const GEO_ALL_LAYERS = [
  GEO_RELIEF_OCEAN,
  GEO_RELIEF_LAND,
  GEO_LAKES_FILL,
  GEO_LAKES_LINE,
  GEO_RIVERS_LINE,
  GEO_LABEL_OCEANS,
  GEO_LABEL_SEAS,
  GEO_LABEL_RANGES,
  GEO_LABEL_PLATEAUS,
  GEO_LABEL_LAKES,
  GEO_LABEL_RIVERS,
  GEO_LABEL_PALEO_LAND,
  GEO_LABEL_PALEO_ICE,
] as const;

/** Layers that carry `start_year`/`end_year` and paleo conditions, with optional `kind` filter. */
export const GEO_FILTERED_LAYERS: { id: string; kinds?: string[] }[] = [
  { id: GEO_LAKES_FILL },
  { id: GEO_LAKES_LINE },
  { id: GEO_RIVERS_LINE },
  { id: GEO_LABEL_RIVERS, kinds: ["river-label"] },
  { id: GEO_LABEL_OCEANS, kinds: ["ocean"] },
  { id: GEO_LABEL_SEAS, kinds: ["sea", "strait"] },
  { id: GEO_LABEL_RANGES, kinds: ["range", "rift"] },
  { id: GEO_LABEL_PLATEAUS, kinds: ["plateau", "basin"] },
  { id: GEO_LABEL_LAKES, kinds: ["lake"] },
  { id: GEO_LABEL_PALEO_LAND, kinds: ["paleo-land"] },
  { id: GEO_LABEL_PALEO_ICE, kinds: ["paleo-ice"] },
];

const FONT_REGULAR = ["Noto Sans Medium"];
const FONT_ITALIC = ["Noto Sans Italic"];

/** Ocean bathymetry layer: drawn over `bg` and under `paleo-land` & `land-fill`. */
export function oceanReliefLayer(theme: BasemapTheme): LayerSpecification {
  return {
    id: GEO_RELIEF_OCEAN,
    type: "raster",
    source: "relief-ocean",
    paint: {
      "raster-opacity": ["interpolate", ["linear"], ["zoom"], 1.4, theme.reliefOcean * 0.7, 4.0, theme.reliefOcean],
      "raster-resampling": "linear",
    },
  };
}

/** Land shaded-relief, natural lakes and rivers: drawn above `land-fill` and under `paleo-sea`, `land-line` & `paleo-ice`. */
export function landPhysicalLayers(theme: BasemapTheme): LayerSpecification[] {
  return [
    {
      id: GEO_RELIEF_LAND,
      type: "raster",
      source: "relief-land",
      paint: {
        "raster-opacity": ["interpolate", ["linear"], ["zoom"], 1.4, theme.reliefLand * 0.68, 4.0, theme.reliefLand],
        "raster-resampling": "linear",
      },
    },
    {
      id: GEO_LAKES_FILL,
      type: "fill",
      source: "geo-lakes",
      minzoom: 2.3,
      paint: {
        "fill-color": theme.lake,
        "fill-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.3, 0,
          3.2, ["match", ["get", "tier"], [1, 2], 0.9, 0],
          4.4, 0.9,
        ],
      },
    },
    {
      id: GEO_LAKES_LINE,
      type: "line",
      source: "geo-lakes",
      minzoom: 2.3,
      paint: {
        "line-color": theme.line,
        "line-width": 0.6,
        "line-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.3, 0,
          3.2, ["match", ["get", "tier"], [1, 2], 0.65, 0],
          4.4, 0.65,
        ],
      },
    },
    {
      id: GEO_RIVERS_LINE,
      type: "line",
      source: "geo-rivers",
      minzoom: 2.5,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": theme.river,
        "line-width": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.5, ["match", ["get", "tier"], 1, 0.8, 2, 0.5, 0.4],
          5.0, ["match", ["get", "tier"], 1, 1.5, 2, 1.15, 0.85],
          8.0, ["match", ["get", "tier"], 1, 2.3, 2, 1.75, 1.35],
        ],
        "line-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.5, 0,
          3.4, ["match", ["get", "tier"], 1, 0.82, 0],
          4.2, ["match", ["get", "tier"], [1, 2], 0.8, 0],
          5.2, 0.76,
        ],
      },
    },
  ];
}

/**
 * Cartographic labels: drawn above `paleo-ice` (so ice-sheet names sit on the ice) and below
 * routes, territories, ancient DNA and site markers so they never fight clickable pins.
 * Every label stays strictly invisible at default globe/tour zoom (1.6–2.4).
 *
 * MapLibre places symbols top-to-bottom (last layer has highest collision priority), so key
 * seas, rivers and Ice Age landmarks sit last to win priority over secondary lakes/plateaus.
 */
export function geographyLabelLayers(theme: BasemapTheme): LayerSpecification[] {
  return [
    {
      id: GEO_LABEL_LAKES,
      type: "symbol",
      source: "geo-labels",
      minzoom: 3.7,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 3.7, 9.5, 6.5, 11.5],
        "text-variable-anchor": ["bottom", "top", "left", "right"],
        "text-radial-offset": 0.75,
        "text-max-width": 8,
        "text-padding": 4,
      },
      paint: {
        "text-color": theme.riverLabel,
        "text-halo-color": theme.riverHalo,
        "text-halo-width": 1.4,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.7, 0,
          4.5, ["match", ["get", "tier"], [1, 2], 0.82, 0],
          5.5, 0.78,
        ],
      },
    },
    {
      id: GEO_LABEL_PLATEAUS,
      type: "symbol",
      source: "geo-labels",
      minzoom: 3.0,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_REGULAR,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.0, ["match", ["get", "tier"], 1, 10, 2, 9.5, 9],
          6.5, ["match", ["get", "tier"], 1, 12.5, 2, 11.5, 10.5],
        ],
        "text-letter-spacing": 0.06,
        "text-max-width": 9,
        "text-padding": 4,
      },
      paint: {
        "text-color": theme.landLabel,
        "text-halo-color": theme.landHalo,
        "text-halo-width": 1.4,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.0, 0,
          3.7, ["match", ["get", "tier"], 1, 0.76, 0],
          4.5, ["match", ["get", "tier"], [1, 2], 0.74, 0],
          5.5, 0.72,
        ],
      },
    },
    {
      id: GEO_LABEL_RANGES,
      type: "symbol",
      source: "geo-labels",
      minzoom: 2.8,
      layout: {
        "symbol-placement": "line-center",
        "text-field": ["get", "name"],
        "text-font": FONT_REGULAR,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.8, ["match", ["get", "tier"], 1, 9.5, 2, 9, 8.5],
          6.5, ["match", ["get", "tier"], 1, 12, 2, 11, 10],
        ],
        "text-letter-spacing": 0.18,
        "text-max-angle": 55,
        "text-padding": 4,
      },
      paint: {
        "text-color": theme.landLabel,
        "text-halo-color": theme.landHalo,
        "text-halo-width": 1.4,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.8, 0,
          3.6, ["match", ["get", "tier"], 1, 0.74, 0],
          4.4, ["match", ["get", "tier"], [1, 2], 0.72, 0],
          5.4, 0.7,
        ],
      },
    },
    {
      id: GEO_LABEL_RIVERS,
      type: "symbol",
      source: "geo-labels",
      minzoom: 3.3,
      layout: {
        "symbol-placement": "line-center",
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.3, ["match", ["get", "tier"], 1, 10, 2, 9.5, 9],
          6.5, ["match", ["get", "tier"], 1, 12.5, 2, 11.5, 10.5],
        ],
        "text-offset": [0, -0.55],
        "text-letter-spacing": 0.04,
        "text-max-angle": 60,
        "text-padding": 3,
      },
      paint: {
        "text-color": theme.riverLabel,
        "text-halo-color": theme.riverHalo,
        "text-halo-width": 1.5,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          3.3, 0,
          4.1, ["match", ["get", "tier"], 1, 0.88, 0],
          4.9, ["match", ["get", "tier"], [1, 2], 0.85, 0],
          5.7, 0.82,
        ],
      },
    },
    {
      id: GEO_LABEL_OCEANS,
      type: "symbol",
      source: "geo-labels",
      minzoom: 2.6,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 2.6, 11.5, 5.5, 15],
        "text-letter-spacing": 0.22,
        "text-max-width": 10,
      },
      paint: {
        "text-color": theme.waterLabel,
        "text-halo-color": theme.waterHalo,
        "text-halo-width": 1.4,
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 2.6, 0, 3.4, 0.7],
      },
    },
    {
      id: GEO_LABEL_SEAS,
      type: "symbol",
      source: "geo-labels",
      minzoom: 2.8,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.8, ["match", ["get", "tier"], 1, 10.5, 2, 9.5, 9],
          6.0, ["match", ["get", "tier"], 1, 13.5, 2, 12, 11],
        ],
        "text-letter-spacing": 0.08,
        "text-max-width": 9,
        "text-padding": 4,
      },
      paint: {
        "text-color": theme.waterLabel,
        "text-halo-color": theme.waterHalo,
        "text-halo-width": 1.4,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.8, 0,
          3.5, ["match", ["get", "tier"], 1, 0.84, 0],
          4.3, ["match", ["get", "tier"], [1, 2], 0.82, 0],
          5.3, 0.8,
        ],
      },
    },
    {
      id: GEO_LABEL_PALEO_LAND,
      type: "symbol",
      source: "geo-labels",
      minzoom: 2.8,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 2.8, 10.5, 5.5, 13],
        "text-letter-spacing": 0.14,
        "text-max-width": 9,
      },
      paint: {
        "text-color": theme.landLabel,
        "text-halo-color": theme.landHalo,
        "text-halo-width": 1.4,
        "text-opacity": ["interpolate", ["linear"], ["zoom"], 2.8, 0, 3.5, 0.84],
      },
    },
    {
      id: GEO_LABEL_PALEO_ICE,
      type: "symbol",
      source: "geo-labels",
      minzoom: 2.8,
      layout: {
        "text-field": ["get", "name"],
        "text-font": FONT_ITALIC,
        "text-size": ["interpolate", ["linear"], ["zoom"], 2.8, 10, 5.5, 12.5],
        "text-letter-spacing": 0.1,
        "text-max-width": 9,
      },
      paint: {
        "text-color": theme.iceLabel,
        "text-halo-color": theme.iceHalo,
        "text-halo-width": 1.5,
        "text-opacity": [
          "interpolate",
          ["linear"],
          ["zoom"],
          2.8, 0,
          3.5, ["match", ["get", "tier"], 1, 0.84, 0],
          4.3, 0.8,
        ],
      },
    },
  ];
}

/** Updates every physical geography layer's paint properties when the viewer switches basemap theme. */
export function applyGeographyTheme(map: MaplibreMap, t: BasemapTheme) {
  if (map.getLayer(GEO_RELIEF_OCEAN)) {
    map.setPaintProperty(GEO_RELIEF_OCEAN, "raster-opacity", ["interpolate", ["linear"], ["zoom"], 1.4, t.reliefOcean * 0.7, 4.0, t.reliefOcean]);
  }
  if (map.getLayer(GEO_RELIEF_LAND)) {
    map.setPaintProperty(GEO_RELIEF_LAND, "raster-opacity", ["interpolate", ["linear"], ["zoom"], 1.4, t.reliefLand * 0.68, 4.0, t.reliefLand]);
  }
  if (map.getLayer(GEO_LAKES_FILL)) map.setPaintProperty(GEO_LAKES_FILL, "fill-color", t.lake);
  if (map.getLayer(GEO_LAKES_LINE)) map.setPaintProperty(GEO_LAKES_LINE, "line-color", t.line);
  if (map.getLayer(GEO_RIVERS_LINE)) map.setPaintProperty(GEO_RIVERS_LINE, "line-color", t.river);
  for (const id of [GEO_LABEL_OCEANS, GEO_LABEL_SEAS]) {
    if (!map.getLayer(id)) continue;
    map.setPaintProperty(id, "text-color", t.waterLabel);
    map.setPaintProperty(id, "text-halo-color", t.waterHalo);
  }
  for (const id of [GEO_LABEL_LAKES, GEO_LABEL_RIVERS]) {
    if (!map.getLayer(id)) continue;
    map.setPaintProperty(id, "text-color", t.riverLabel);
    map.setPaintProperty(id, "text-halo-color", t.riverHalo);
  }
  for (const id of [GEO_LABEL_RANGES, GEO_LABEL_PLATEAUS, GEO_LABEL_PALEO_LAND]) {
    if (!map.getLayer(id)) continue;
    map.setPaintProperty(id, "text-color", t.landLabel);
    map.setPaintProperty(id, "text-halo-color", t.landHalo);
  }
  if (map.getLayer(GEO_LABEL_PALEO_ICE)) {
    map.setPaintProperty(GEO_LABEL_PALEO_ICE, "text-color", t.iceLabel);
    map.setPaintProperty(GEO_LABEL_PALEO_ICE, "text-halo-color", t.iceHalo);
  }
}
