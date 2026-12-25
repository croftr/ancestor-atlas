export type Category = "species" | "culture" | "civilization" | "city" | "event";
export const CATEGORIES: Category[] = ["species", "culture", "civilization", "city", "event"];

/** Registry entry (public/data/entities.json): one per species / culture / civilization / group / city / event. */
export interface Entity {
  id: string; // == feature.entity_id
  name: string;
  category: Category;
  start_year: number; // overall span, astronomical
  end_year: number;
  description: string;
  wikidata?: string;
  wikipedia_url?: string;
  source_ids: string[]; // keys into sources.json
  parent_id?: string; // optional group entity
  group?: boolean; // umbrella entity with no geometry of its own
  color?: string; // civilizations: build-time colour
  region?: string; // civilizations: where most of the territory lay (scripts/lib/regions.ts), or set in entities.yaml; cities: where the city lies
  image_url?: string; // optional WebP image asset URL
  image_credit?: string; // required with image_url: author/licence, or that it is AI-generated (not shown)
  image_caption?: string; // what the picture shows; required for an AI-generated one, shown in place of its credit
  /**
   * More pictures after the main one (image_url stays the display picture), in the order they are
   * shown. For now only shown while a tour holds on this entity's card (src/tours/tourPicture.ts).
   */
  extra_images?: ExtraImage[];
  /** Shared stand-in picture (picture-groups.yaml), shown until the entity has its own. */
  fallback_image?: {
    url: string;
    credit: string;
    label: string;
    caption?: string;
    video?: { src: string; credit: string };
    sound?: { src: string; credit: string };
  };
  // Events (cities use date_text and related_ids too)
  year?: number; // best date (start_year..end_year is the stated range, or equal to it)
  date_text?: string; // the date as written, e.g. "c. 3.3 million years ago"
  related_ids?: string[]; // events: the species / cultures / civilizations they concern; cities: part_of, then the others they were ruled by or grew out of
  part_of?: string; // cities: the civilization or culture the city belongs to (eyebrow, Cities page)
  subtype?: string; // optional eyebrow label overriding the category noun (e.g. "Proto-city" for Neolithic/Chalcolithic towns)
  media?: MediaItem[]; // videos and audio, hosted outside the repo (see mediaUrl in config.ts)
  /**
   * Animated version of the main picture (`image_url`), played muted once a second after the picture
   * is shown (card, picture viewer, species page; on a tour, a second after the stop opens). `src`: bucket key (`video/<category>/<id>-v<n>.mp4`), see
   * scripts/video/species.ts.
   */
  video?: { src: string; credit: string };
  /**
   * The description read aloud (Listen button; played by tours). `src`: bucket key, see
   * scripts/audio/narrate.ts. `text_hash`: textHash() of the description that was recorded, so the
   * validator can warn when the text has changed since.
   */
  narration?: { src: string; credit: string; text_hash: string };
}

/**
 * An extra picture. `at`: seconds after the card opens in a tour (when the narration starts) to switch
 * to it; without one, the main picture and the extras share the stop's hold evenly.
 */
export interface ExtraImage {
  url: string; // "/images/..." in public/, or an https URL
  credit: string; // author/licence, or that it is AI-generated
  caption?: string; // what it shows (alt text, and beside the credit)
  source?: string; // the page it came from (e.g. its Wikimedia Commons file page); the credit links to it
  at?: number;
}

/** A video or audio clip. `src` is a key in the media bucket ("events/x.mp4") or a full https URL. */
export interface MediaItem {
  kind: "video" | "audio";
  src: string;
  title: string;
  credit: string; // author/licence, or that it is AI-generated
}

/** Feature properties (public/data/features.geojson). Flat so MapLibre can filter on them. */
export interface FeatureProps {
  id: string; // "homo-erectus@dmanisi"
  entity_id: string;
  category: Category; // duplicated for GPU filtering
  start_year: number; // astronomical
  end_year: number;
  label?: string;
  date_text?: string;
  confidence?: "high" | "medium" | "low";
  weight?: number; // culture heatmap intensity 0–1
  source_id: string;
  source_ref?: string;
  refs?: string; // publications behind the dates (bulk sources), "; "-separated
  via?: string; // radiocarbon compilations the dates were taken from (bulk sources), "; "-separated
  cultures?: string; // archaeological cultures in the same layer as the finds (ROAD) that are not culture entities, "; "-separated
  culture_ids?: string; // culture entities in the same layer as the finds (ROAD, via culture-labels.csv), "; "-separated
  finds?: number; // fossil specimens ROAD records at this point (incl. ROAD localities listed on it); unset: not counted
  also_recorded?: string; // ROAD localities near this point, merged into it: "<localities>: <ages and finds>", " | "-separated
  color?: string; // civilizations: fill colour
  line_color?: string; // civilizations: darker outline colour
  wikipedia_phrase?: string; // per-row Wikipedia page, when it differs from the entity's
  // Evidence for curated point sites (species/culture). Empty on a `recall` row until it is checked.
  wikidata?: string; // site QID, e.g. "Q20573231"
  coord_source?: string; // where lat/lon came from, e.g. "wikidata:Q20573231#P625", "doi:10.1126/…"
  notes?: string; // caveat shown on the card, e.g. place-level coordinates (events)
  date_source?: string; // where the dates came from, e.g. "doi:10.1038/…", "wikipedia:Dmanisi_hominins@1378502810"
}

/** Entry of public/data/sources.json. */
export interface Source {
  id: string;
  name: string;
  url: string;
  licence: string;
  citation: string;
}

export const wikipediaUrl = (phrase: string) =>
  `https://en.wikipedia.org/wiki/${encodeURIComponent(phrase.replace(/ /g, "_")).replace(/%2F/g, "/")}`;
