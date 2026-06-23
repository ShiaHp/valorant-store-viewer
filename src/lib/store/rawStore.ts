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
