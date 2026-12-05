import { MAX_YEAR, MIN_YEAR, yearToPos } from "./scale";

const bce = (years: number) => 1 - years;

export type ScaleKind = "archaeological" | "geological";

export interface TimePeriod {
  id: string;
  scale: ScaleKind;
  label: string;
  shortLabel: string;
  startYear: number;
  endYear: number;
  dateText: string;
  summary: string;
  /** Optional caveat (e.g. regional timing differences for archaeological ages). */
  note?: string;
  /** Base tint used for the band fill and hover swatch. */
  color: string;
  /** True for the pre-stone-tool opening before the Paleolithic. */
  muted?: boolean;
  /** Soft blended left boundary (for gradual, regionally staggered cultural transitions). */
  softStart?: boolean;
}

/**
 * Five-age archaeological system (expanded Three-Age System), preceded by early hominins before
 * stone tools (Lomekwian, c. 3.3M yrs ago). Dates align with the earliest/canonical transitions
 * used in data/curated/events.yaml; regional variation is explained on hover.
 */
export const ARCHAEOLOGICAL_AGES: TimePeriod[] = [
  {
    id: "pre-stone-age",
    scale: "archaeological",
    label: "Pre-Stone Age",
    shortLabel: "Pre-tools",
    startYear: MIN_YEAR,
    endYear: bce(3_300_000),
    dateText: "Before c. 3.3 million years ago",
    summary:
      "Early hominins from Sahelanthropus to Australopithecus, before the oldest known intentionally flaked stone tools.",
    color: "#6b7385",
    muted: true,
  },
  {
    id: "paleolithic",
    scale: "archaeological",
    label: "Paleolithic",
    shortLabel: "Paleo.",
    startYear: bce(3_300_000),
    endYear: bce(10_000),
    dateText: "c. 3.3 million years ago – 10,000 BCE",
    summary:
      "The Old Stone Age—over 99% of human technological history. Hunter-gatherers crafted flaked stone tools, controlled fire, made cave art and peopled every habitable continent.",
    note: "Subdivided into Lower (handaxes), Middle (prepared-core points) and Upper (blades & art) Paleolithic.",
    color: "#9a8f7e",
  },
  {
    id: "mesolithic",
    scale: "archaeological",
    label: "Mesolithic",
    shortLabel: "Meso.",
    startYear: bce(10_000),
    endYear: bce(8_000),
    dateText: "c. 10,000 – 8,000 BCE (later in Europe)",
    summary:
      "The Middle Stone Age transition as Ice Age glaciers melted: foragers adapted to warming forests and coasts with tiny microlith blades, bows, fishing gear and canoes.",
    note: "Timing varied widely—ended around 8,000 BCE in the Near East, but lasted until 6,500–4,000 BCE across much of Europe.",
    color: "#5f987b",
    softStart: true,
  },
  {
    id: "neolithic",
    scale: "archaeological",
    label: "Neolithic",
    shortLabel: "Neo.",
    startYear: bce(8_000),
    endYear: bce(3_300),
    dateText: "c. 8,000 – 3,300 BCE (c. 10,000 BCE in Near East)",
    summary:
      "The New Stone Age: farming, domesticated crops and livestock, ground stone axes, pottery, permanent villages and the first monumental sites.",
    note: "Began independently in the Fertile Crescent (~10,000 BCE), China (~7,000 BCE) and the Americas, reaching northern Europe around 4,000 BCE.",
    color: "#c99b4f",
    softStart: true,
  },
  {
    id: "bronze-age",
    scale: "archaeological",
    label: "Bronze Age",
    shortLabel: "Bronze",
    startYear: bce(3_300),
    endYear: bce(1_200),
    dateText: "c. 3,300 – 1,200 BCE",
    summary:
      "Smelting copper with tin or arsenic produced harder bronze tools and weapons, spurring long-distance trade networks, early writing and the first empires.",
    note: "Began c. 3,300 BCE in Mesopotamia and Egypt and c. 2,000 BCE in China and Britain; some regions moved directly from stone to iron.",
    color: "#cf7d43",
    softStart: true,
  },
  {
    id: "iron-age",
    scale: "archaeological",
    label: "Iron Age",
    shortLabel: "Iron",
    startYear: bce(1_200),
    endYear: MAX_YEAR,
    dateText: "c. 1,200 BCE – 1 CE (and later)",
    summary:
      "Abundant iron ore replaced scarce tin-bronze for everyday tools, ploughs and weapons, accelerating population growth, coinage and classical states.",
    note: "Spread from Anatolia and the eastern Mediterranean after c. 1,200 BCE; also developed independently in sub-Saharan Africa and South Asia.",
    color: "#7f96b5",
    softStart: true,
  },
];

/**
 * Geological epochs covering the atlas's span (8M yrs ago to 1 CE). Unlike archaeological ages,
 * geological boundaries are global and synchronous.
 */
export const GEOLOGICAL_EPOCHS: TimePeriod[] = [
  {
    id: "miocene",
    scale: "geological",
    label: "Miocene",
    shortLabel: "Mio.",
    startYear: MIN_YEAR,
    endYear: bce(5_333_000),
    dateText: "23 – 5.33 million years ago (shown from 8M)",
    summary:
      "A warmer, drier epoch when African forests gave way to open savannas and the hominin lineage diverged from our last common ancestor with chimpanzees.",
    color: "#b8824c",
  },
  {
    id: "pliocene",
    scale: "geological",
    label: "Pliocene",
    shortLabel: "Plio.",
    startYear: bce(5_333_000),
    endYear: bce(2_580_000),
    dateText: "5.33 – 2.58 million years ago",
    summary:
      "A gradually cooling world as northern ice sheets began to form. Upright hominins such as Australopithecus thrived in Africa and struck the first stone tools.",
    color: "#ad7265",
  },
  {
    id: "pleistocene",
    scale: "geological",
    label: "Pleistocene",
    shortLabel: "Pleist.",
    startYear: bce(2_580_000),
    endYear: bce(9_700),
    dateText: "2.58 million years ago – 9,700 BCE",
    summary:
      "The Ice Age epoch of repeated glacial advances, lower sea levels and exposed land bridges. The genus Homo evolved, mastered fire and spread across the globe.",
    color: "#6a99c7",
  },
  {
    id: "holocene",
    scale: "geological",
    label: "Holocene",
    shortLabel: "Holo.",
    startYear: bce(9_700),
    endYear: MAX_YEAR,
    dateText: "9,700 BCE – present (shown to 1 CE)",
    summary:
      "Our current warm interglacial epoch following the last Ice Age. Steadier climates and rising seas set the stage for farming, cities and civilizations.",
    color: "#4da38f",
  },
];

/** The period containing `year` (inclusive of the final period's endYear). */
export function periodAt(periods: TimePeriod[], year: number): TimePeriod | undefined {
  if (!periods.length) return undefined;
  return (
    periods.find((p) => year >= p.startYear && year < p.endYear) ??
    (year >= periods[periods.length - 1].startYear && year <= periods[periods.length - 1].endYear
      ? periods[periods.length - 1]
      : undefined)
  );
}

/** Normalized slider coordinates (0..1) for a period band. */
export function periodBounds(period: TimePeriod): { left: number; width: number; mid: number } {
  const left = yearToPos(period.startYear);
  const right = yearToPos(period.endYear);
  const width = Math.max(0, right - left);
  return { left, width, mid: left + width / 2 };
}

/**
 * Picks full label, abbreviated label, or none depending on the band's rendered pixel width,
 * keeping text crisp without clipping or spilling across neighbours.
 */
export function periodLabel(period: TimePeriod, widthPx: number): string {
  const fullMin = Math.ceil(period.label.length * 6.2 + 12);
  if (widthPx >= fullMin) return period.label;
  const shortMin = Math.ceil(period.shortLabel.length * 6.2 + 8);
  if (widthPx >= shortMin) return period.shortLabel;
  return "";
}

const MESOLITHIC_START = ARCHAEOLOGICAL_AGES.find((p) => p.id === "mesolithic")!.startYear;

/**
 * Era label shown under the year on the globe's time slider: from the Mesolithic onward it
 * always matches the archaeological age strip (even if the strip is hidden); earlier on it
 * keeps the broader human-evolution era label ("Earliest hominins", "Early Homo", etc.).
 */
export function sliderEraLabel(year: number, fallbackEra?: string): string | undefined {
  if (year >= MESOLITHIC_START) return periodAt(ARCHAEOLOGICAL_AGES, year)?.label ?? fallbackEra;
  return fallbackEra;
}
