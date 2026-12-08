import { CardAction, CardIcon } from "../ui/CardParts";
import { useAuthStore } from "./store";
import type { FavouriteItemType } from "./types";
import { favKey, useUserDataStore } from "./userData";

/**
 * Signed-in-only favourite toggle. Returns `null` when signed out so non-signed-in visitors
 * see the exact same UI as before.
 */
export default function SaveButton({
  itemType,
  itemId,
  variant = "pill",
  name,
}: {
  itemType: FavouriteItemType;
  itemId: string;
  variant?: "card-action" | "pill" | "compact";
  /** Optional item name for accessible labels. */
  name?: string;
}) {
  const signedIn = useAuthStore((s) => s.status === "signed_in");
  const saved = useUserDataStore((s) => s.favouriteKeys.has(favKey(itemType, itemId)));

  if (!signedIn) return null;

  const onClick = () => {
    void useUserDataStore.getState().toggleFavourite(itemType, itemId);
  };

  const title = saved
    ? `Remove ${name ? `${name} ` : ""}from saved`
    : `Save ${name ? `${name} ` : ""}to your favourites`;

  if (variant === "card-action") {
    return (
      <CardAction
        icon={saved ? "starFilled" : "star"}
        label={saved ? "Saved" : "Save"}
        title={title}
        active={saved}
        onClick={onClick}
      />
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        className={`save-btn-compact${saved ? " saved" : ""}`}
        onClick={onClick}
        aria-pressed={saved}
        aria-label={title}
        title={title}
      >
        <CardIcon name={saved ? "starFilled" : "star"} size={14} />
        <span>{saved ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`tl-btn save-btn-pill${saved ? " saved" : ""}`}
      onClick={onClick}
      aria-pressed={saved}
      title={title}
    >
      <CardIcon name={saved ? "starFilled" : "star"} size={16} />
      {saved ? "Saved" : "Save"}
    </button>
  );
}
