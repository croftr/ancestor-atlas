import { BASEMAP_THEMES } from "../config";
import type { DnaColour } from "../dna/haplogroups";
import { useStore } from "../store";
import type { SyncedSettings } from "./types";

/** Read the syncable user preferences from the Zustand app store. */
export function extractSettings(): SyncedSettings {
  const s = useStore.getState();
  return {
    basemap: s.basemap,
    paleo: s.paleo,
    geography: s.geography,
    routes: s.routes,
    geneFlow: s.geneFlow,
    dna: s.dna,
    dnaColour: s.dnaColour,
    climatePanel: s.climatePanel,
    legendPanel: s.legendPanel,
    agesStrip: s.agesStrip,
    geoStrip: s.geoStrip,
    eraChips: s.eraChips,
  };
}

/** Validate untrusted JSON from `profiles.settings` so malformed or stale fields are ignored. */
export function sanitizeSettings(raw: unknown): SyncedSettings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const out: SyncedSettings = {};

  if (typeof obj.basemap === "string" && BASEMAP_THEMES[obj.basemap]) out.basemap = obj.basemap;
  if (typeof obj.paleo === "boolean") out.paleo = obj.paleo;
  if (typeof obj.geography === "boolean") out.geography = obj.geography;
  if (typeof obj.routes === "boolean") out.routes = obj.routes;
  if (typeof obj.geneFlow === "boolean") out.geneFlow = obj.geneFlow;
  if (typeof obj.dna === "boolean") out.dna = obj.dna;
  if (obj.dnaColour === "y" || obj.dnaColour === "mt" || obj.dnaColour === "plain") {
    out.dnaColour = obj.dnaColour as DnaColour;
  }
  if (typeof obj.climatePanel === "boolean") out.climatePanel = obj.climatePanel;
  if (typeof obj.legendPanel === "boolean") out.legendPanel = obj.legendPanel;
  if (typeof obj.agesStrip === "boolean" || obj.agesStrip === null) out.agesStrip = obj.agesStrip;
  if (typeof obj.geoStrip === "boolean" || obj.geoStrip === null) out.geoStrip = obj.geoStrip;
  if (typeof obj.eraChips === "boolean") out.eraChips = obj.eraChips;

  return out;
}

let applyingRemote = false;

/** Apply remote synced settings into `useStore` (and localStorage via its setters). */
export function applySettings(settings: SyncedSettings): void {
  const s = useStore.getState();
  // Never stomp on a tour's temporary layer overrides (paleo / dna).
  if (s.tour) return;

  applyingRemote = true;
  try {
    if (settings.basemap !== undefined) s.setBasemap(settings.basemap);
    if (settings.paleo !== undefined) s.setPaleo(settings.paleo);
    if (settings.geography !== undefined) s.setGeography(settings.geography);
    if (settings.routes !== undefined) s.setRoutes(settings.routes);
    if (settings.geneFlow !== undefined) s.setGeneFlow(settings.geneFlow);
    if (settings.dna !== undefined) s.setDna(settings.dna);
    if (settings.dnaColour !== undefined) s.setDnaColour(settings.dnaColour);
    if (settings.climatePanel !== undefined) s.setClimatePanel(settings.climatePanel);
    if (settings.legendPanel !== undefined) s.setLegendPanel(settings.legendPanel);
    if (typeof settings.agesStrip === "boolean") s.setAgesStrip(settings.agesStrip);
    if (typeof settings.geoStrip === "boolean") s.setGeoStrip(settings.geoStrip);
    if (settings.eraChips !== undefined) s.setEraChips(settings.eraChips);
  } finally {
    applyingRemote = false;
  }
}

/**
 * Watch local Settings changes while signed in and debounce saves to Supabase.
 * Ignores changes made while applying remote settings or while a guided tour is active
 * (tours temporarily override `paleo` and `dna` and restore them afterwards).
 */
export function startSettingsSync(onSave: (settings: SyncedSettings) => void, delayMs = 800): () => void {
  let lastJson = JSON.stringify(extractSettings());
  let timer: number | null = null;

  const unsub = useStore.subscribe((state) => {
    if (applyingRemote || state.tour !== null) return;
    const current = extractSettings();
    const nextJson = JSON.stringify(current);
    if (nextJson === lastJson) return;
    lastJson = nextJson;
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      onSave(current);
    }, delayMs);
  });

  return () => {
    unsub();
    if (timer !== null) window.clearTimeout(timer);
  };
}
