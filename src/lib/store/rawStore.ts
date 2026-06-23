/**
 * Raw shapes of the Riot `POST /store/v3/storefront/{puuid}` response we depend
 * on. Riot sends much more; we type only the fields we read. Everything is
 * optional because this is an unofficial, version-drifting endpoint — the
 * resolver (resolve.ts) must tolerate missing pieces rather than throw.
 */

/** Valorant Points currency UUID — the cost key inside every offer's `Cost` map. */
export const VP_CURRENCY = "85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741";

export interface RawReward {
  readonly ItemTypeID?: string;
  readonly ItemID?: string;
  readonly Quantity?: number;
}

export interface RawStoreOffer {
  readonly OfferID?: string;
  readonly Cost?: Record<string, number>;
  readonly Rewards?: readonly RawReward[];
}

export interface RawBundleItem {
  readonly Item?: { readonly ItemTypeID?: string; readonly ItemID?: string; readonly Amount?: number };
  readonly BasePrice?: number;
  readonly DiscountedPrice?: number;
  readonly CurrencyID?: string;
}

export interface RawBundle {
  readonly ID?: string;
  readonly DataAssetID?: string;
  readonly Items?: readonly RawBundleItem[];
  readonly TotalBaseCost?: Record<string, number> | null;
  readonly TotalDiscountedCost?: Record<string, number> | null;
  readonly DurationRemainingInSeconds?: number;
}

export interface RawBonusOffer {
  readonly BonusOfferID?: string;
  readonly Offer?: RawStoreOffer;
  readonly DiscountPercent?: number;
  readonly DiscountCosts?: Record<string, number>;
}

export interface RawStorefront {
  readonly SkinsPanelLayout?: {
    readonly SingleItemOffers?: readonly string[];
    readonly SingleItemStoreOffers?: readonly RawStoreOffer[];
    readonly SingleItemOffersRemainingDurationInSeconds?: number;
  };
  readonly FeaturedBundle?: {
    readonly Bundles?: readonly RawBundle[];
    readonly BundleRemainingDurationInSeconds?: number;
  };
  readonly BonusStore?: {
    readonly BonusStoreOffers?: readonly RawBonusOffer[];
    readonly BonusStoreRemainingDurationInSeconds?: number;
  };
}

/** Read the VP amount out of a Riot `Cost`/`DiscountCosts` map. */
export function vpCost(cost: Record<string, number> | null | undefined): number {
  if (!cost) return 0;
  return cost[VP_CURRENCY] ?? 0;
}

/** valorant-api item-type UUIDs → human label, used to name a bundle item we couldn't resolve. */
const ITEM_TYPE_LABELS: Record<string, string> = {
  "e7c63390-eda7-46e0-bb7a-a6abdacd2433": "Weapon Skin",
  "3ad1b2b2-acdb-4524-852f-954a76ddae0a": "Skin Variant",
  "d5f120f8-ff8c-4aac-92ea-f2b5acbe9475": "Spray",
  "dd3bf334-87f3-40bd-b043-682a57a8dc3a": "Gun Buddy",
  "3f296c07-64c3-494c-923b-fe692a4fa1bd": "Player Card",
  "de7caa6b-adf7-4588-bbd1-143831e786c6": "Player Title",
};

/** Best-effort label for a bundle item when name lookup misses (never empty). */
export function itemTypeLabel(itemTypeId: string | undefined): string {
  return (itemTypeId && ITEM_TYPE_LABELS[itemTypeId]) || "Bundle Item";
}
