import type { NewsTopic } from "../news/types";

/** Types mirroring supabase/schema.sql. */

export type FavouriteItemType = "entity" | "tour" | "news";

export interface Profile {
  id: string;
  unsubscribe_token: string;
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
  cadence: NewsCadence;
  last_notified_at: string | null;
  created_at: string;
  updated_at: string;
}
