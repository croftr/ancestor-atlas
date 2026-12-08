import type { DnaColour } from "../dna/haplogroups";
import type { NewsTopic } from "../news/types";

/** Types mirroring supabase/schema.sql. */

export type FavouriteItemType = "entity" | "tour" | "news";

export interface SyncedSettings {
  basemap?: string;
  paleo?: boolean;
  geography?: boolean;
  routes?: boolean;
  geneFlow?: boolean;
  dna?: boolean;
  dnaColour?: DnaColour;
  climatePanel?: boolean;
  legendPanel?: boolean;
  agesStrip?: boolean | null;
  geoStrip?: boolean | null;
  eraChips?: boolean;
}

export interface Profile {
  id: string;
  unsubscribe_token: string;
  settings: SyncedSettings;
  created_at: string;
  updated_at: string;
}

export interface Favourite {
  user_id: string;
  item_type: FavouriteItemType;
  item_id: string;
  created_at: string;
}

export type NewsCadence = "daily" | "weekly" | "off";

export interface NewsSubscription {
  user_id: string;
  topics: NewsTopic[];
  entity_ids: string[];
  include_favourites: boolean;
  cadence: NewsCadence;
  last_notified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TourProgress {
  user_id: string;
  tour_id: string;
  stop_index: number;
  completed: boolean;
  updated_at: string;
}
