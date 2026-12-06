import type { EraIconName } from "./ui/EraIcon";

// `ink`: a dark shade of `color` for the icon and outline on a category badge or map marker
// (softer than black; each at least 4:1 contrast against `color`).
export const CATEGORY_STYLE = {
  species: { label: "Species", color: "#ffd166", ink: "#5a3a0c", shape: "Point sites" },
  culture: { label: "Cultures", color: "#06d6a0", ink: "#0a4535", shape: "Fuzzy zones" },
  civilization: { label: "Civilizations", color: "#ef476f", ink: "#4a0b1d", shape: "Territories" },
  city: { label: "Cities", color: "#74c0fc", ink: "#0b3a5e", shape: "Towns and cities" },
  event: { label: "Events", color: "#c39bff", ink: "#3a1a6b", shape: "Moments" },
} as const;

// Era jump chips under the time slider, each tied to an event in events.yaml: the chip jumps to the event's year
// (snapped to the slider), so the event is always on the globe when you land. Oldest first. `icon` names a pictogram
// in ui/EraIcon.tsx and `tint` colours it (earthy tones: bone, flint, ochre, wheat, bronze, marble).
export const ERA_PRESETS: { label: string; event: string; icon: EraIconName; tint: string }[] = [
  { label: "First hominins", event: "hominin-divergence", icon: "skull", tint: "#e6dcc4" },
  { label: "First tools", event: "lomekwian-tools", icon: "handaxe", tint: "#b9c1cc" },
  { label: "Out of Africa", event: "out-of-africa-dmanisi", icon: "migration", tint: "#e8a865" },
  { label: "Fire", event: "control-of-fire", icon: "fire", tint: "#ff9a4d" },
  { label: "Modern humans", event: "modern-humans-emerge", icon: "footprints", tint: "#d9b48a" },
  { label: "Cave art", event: "figurative-cave-art", icon: "cave-animal", tint: "#e0794f" },
  { label: "First farmers", event: "birth-of-agriculture", icon: "wheat", tint: "#f0c85a" },
  { label: "Bronze Age", event: "bronze-age", icon: "dagger", tint: "#d39a5b" },
  { label: "Pyramids", event: "great-pyramid", icon: "pyramid", tint: "#e9e2d2" },
  { label: "Coinage", event: "minted-coinage", icon: "coin", tint: "#e0b94f" },
];

// Timeline eras: the chunks the timeline's Earlier / Later buttons step through, oldest first.
// Each runs from its start to the next one's start (the last to 1 CE); the first starts at the
// beginning of the axis. Sized to what is in them, so each is readable when it fills the screen.
// "first-civilization" starts the era where the earliest civilization in the data begins.
const bce = (years: number) => 1 - years; // astronomical year of "N BCE"
export type EraStart = number | null | "first-civilization";
export const TIMELINE_ERAS: { label: string; start: EraStart }[] = [
  { label: "Earliest hominins", start: null }, // ~7.5–3 Ma: Sahelanthropus to Lucy
  { label: "Early Homo", start: bce(3_000_000) }, // Oldowan, Acheulean, H. erectus
  { label: "Neanderthals & early sapiens", start: bce(500_000) }, // Middle Stone Age, Mousterian
  { label: "Late Ice Age", start: bce(50_000) }, // Aurignacian to Clovis
  { label: "Neolithic", start: bce(10_000) }, // first farmers
  { label: "Civilizations", start: "first-civilization" }, // states and empires (c. 3,400 BCE on)
];

export interface BasemapTheme {
  label: string;
  bg: string;
  fill: string;
  line: string;
  /** Ice sheets of the time (map/paleo.ts). */
  ice: string;
  /** Physical geography & cartographic labels (map/geography.ts). */
  river: string;
  lake: string;
  reliefLand: number;
  reliefOcean: number;
  waterLabel: string;
  waterHalo: string;
  riverLabel: string;
  riverHalo: string;
  landLabel: string;
  landHalo: string;
  iceLabel: string;
  iceHalo: string;
}

export const BASEMAP_THEMES: Record<string, BasemapTheme> = {
  slate: {
    label: "Slate",
    bg: "#3b4f66",
    fill: "#8d9bab",
    line: "#c3ccd6",
    ice: "#e8eff6",
    river: "#4b6a87",
    lake: "#425b75",
    reliefLand: 0.42,
    reliefOcean: 0.24,
    waterLabel: "#c3d7ea",
    waterHalo: "rgba(42, 58, 77, 0.82)",
    riverLabel: "#21364c",
    riverHalo: "rgba(141, 155, 171, 0.85)",
    landLabel: "#26313d",
    landHalo: "rgba(141, 155, 171, 0.82)",
    iceLabel: "#3e556e",
    iceHalo: "rgba(232, 239, 246, 0.85)",
  },
  atlas: {
    label: "Atlas",
    bg: "#a9c6d9",
    fill: "#ece3c8",
    line: "#9c8f69",
    ice: "#ffffff",
    river: "#5b89a8",
    lake: "#8fb3ca",
    reliefLand: 0.40,
    reliefOcean: 0.22,
    waterLabel: "#2d516b",
    waterHalo: "rgba(169, 198, 217, 0.82)",
    riverLabel: "#2d5876",
    riverHalo: "rgba(236, 227, 200, 0.88)",
    landLabel: "#5b4f35",
    landHalo: "rgba(236, 227, 200, 0.85)",
    iceLabel: "#4a6178",
    iceHalo: "rgba(255, 255, 255, 0.88)",
  },
  natural: {
    label: "Natural",
    bg: "#8fb3c4",
    fill: "#b9c79a",
    line: "#6f8a5c",
    ice: "#f2f7fa",
    river: "#4d7d94",
    lake: "#769eb1",
    reliefLand: 0.42,
    reliefOcean: 0.22,
    waterLabel: "#234659",
    waterHalo: "rgba(143, 179, 196, 0.82)",
    riverLabel: "#265066",
    riverHalo: "rgba(185, 199, 154, 0.86)",
    landLabel: "#3d4d2f",
    landHalo: "rgba(185, 199, 154, 0.84)",
    iceLabel: "#455e73",
    iceHalo: "rgba(242, 247, 250, 0.88)",
  },
  dusk: {
    label: "Dusk",
    bg: "#1f3a54",
    fill: "#d9c9a3",
    line: "#8a7b57",
    ice: "#eef3f8",
    river: "#4d7899",
    lake: "#375e7d",
    reliefLand: 0.44,
    reliefOcean: 0.24,
    waterLabel: "#b7d3e8",
    waterHalo: "rgba(18, 36, 54, 0.8)",
    riverLabel: "#2a4f6d",
    riverHalo: "rgba(217, 201, 163, 0.85)",
    landLabel: "#564830",
    landHalo: "rgba(217, 201, 163, 0.82)",
    iceLabel: "#415975",
    iceHalo: "rgba(238, 243, 248, 0.85)",
  },
  night: {
    label: "Night",
    bg: "#0a1424",
    fill: "#2a3652",
    line: "#5b6f96",
    ice: "#9fb2d1",
    river: "#4b719e",
    lake: "#15253d",
    reliefLand: 0.36,
    reliefOcean: 0.28,
    waterLabel: "#89aed1",
    waterHalo: "rgba(10, 20, 36, 0.85)",
    riverLabel: "#8fb7de",
    riverHalo: "rgba(42, 54, 82, 0.88)",
    landLabel: "#a8b8d4",
    landHalo: "rgba(42, 54, 82, 0.85)",
    iceLabel: "#1e2e47",
    iceHalo: "rgba(159, 178, 209, 0.85)",
  },
};

export const DEFAULT_BASEMAP = "dusk";

/** Small screens: the globe's panels stack in a column around it (index.css uses the same width). */
export const STACKED_QUERY = "(max-width: 900px)";

// Videos and audio live in S3, not the repo. Media `src` values are keys in this bucket; a full
// https URL is used as is. Override with VITE_MEDIA_BASE (e.g. a CloudFront domain) without
// touching the data.
export const MEDIA_BASE = (
  (import.meta.env.VITE_MEDIA_BASE as string | undefined) ?? "https://robs-ancestors-atlas.s3.eu-west-2.amazonaws.com"
).replace(/\/+$/, "");
export const mediaUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${MEDIA_BASE}/${src.replace(/^\/+/, "")}`);

// Images under public/images/ are synced to S3/CloudFront (`npm run images:upload`) and omitted
// from dist/ in production builds; local `npm run dev` still serves public/images/ directly.
export const imageUrl = (url: string) => (!import.meta.env.DEV && url.startsWith("/images/") ? `${MEDIA_BASE}${url}` : url);

/** The small globe at the top left while the picture viewer is open (map/MapView.tsx, ui/PictureViewer.tsx). */
export const MINI_GLOBE = { left: 20, top: 20, size: 168 };
