// Single source of truth for shared types. Update this first, then propagate.

/** Riot shard/region. The four PD shards used by the storefront API. */
export type Shard = "na" | "eu" | "ap" | "kr";

/** Tokens obtained from the unofficial Riot client auth flow. Browser-only — never persisted server-side. */
export interface RiotSession {
  readonly accessToken: string;
  readonly entitlementsToken: string;
  readonly puuid: string;
  readonly shard: Shard;
  /** Riot client version string, e.g. "release-09.00-shipping-..." */
  readonly clientVersion: string;
  /** Epoch ms when the access token expires (≈1h). */
  readonly expiresAt: number;
}

/** Result of completing the Riot OAuth redirect login. */
export type AuthResult =
  | { readonly type: "success"; readonly session: RiotSession }
  | { readonly type: "error"; readonly message: string };

/** A resolved, display-ready skin offer (after joining Riot UUIDs with valorant-api.com assets). */
export interface SkinOffer {
  readonly offerId: string;
  /** Base skin UUID — stable identity for favoriting/dedup across store + browse. */
  readonly skinId: string;
  readonly skinLevelId: string;
  readonly skinName: string;
  readonly weaponName: string;
  readonly displayIcon: string | null;
  /** MP4 showcase clip for this skin (the primary/offered level), when available. */
  readonly video: string | null;
  /** All levels of this skin, each with its own video — for the preview selector. */
  readonly levels: readonly SkinLevel[];
  /** Color variants (chromas), each with its own video — for the preview selector. */
  readonly variants: readonly SkinLevel[];
  readonly tier: SkinTier | null;
  readonly costVp: number;
  /** True when the player already owns this skin (any of its levels). */
  readonly owned: boolean;
}

/** One selectable level/variant of a skin — its showcase video (the in-game pips). */
export interface SkinLevel {
  /** Display label, e.g. "Level 1" or "Variant 2". */
  readonly name: string;
  /** MP4 showcase clip for this level/variant, when valorant-api has one. */
  readonly video: string | null;
  /** Color-swatch image (variants/chromas only). */
  readonly swatch?: string | null;
}

/** Content tier metadata (Select/Deluxe/Premium/Exclusive/Ultra) from valorant-api.com. */
export interface SkinTier {
  readonly name: string;
  readonly highlightColor: string;
  readonly displayIcon: string | null;
}

/** A featured bundle currently in the store. */
export interface BundleOffer {
  readonly bundleId: string;
  readonly name: string;
  readonly displayIcon: string | null;
  readonly totalBaseCostVp: number | null;
  readonly totalDiscountedCostVp: number | null;
  readonly secondsRemaining: number;
  readonly items: readonly BundleItem[];
}

export interface BundleItem {
  readonly itemId: string;
  readonly name: string;
  readonly displayIcon: string | null;
  /** MP4 showcase clip when the item is a skin with one; null otherwise. */
  readonly video: string | null;
  /** Per-level videos when the item is a skin (empty for non-skins). */
  readonly levels: readonly SkinLevel[];
  /** Chroma-variant videos when the item is a skin (empty for non-skins). */
  readonly variants: readonly SkinLevel[];
  readonly costVp: number;
  /** True when the player already owns this item (skins only; false otherwise). */
  readonly owned: boolean;
}

/** The full resolved storefront shown in the UI. */
export interface Storefront {
  readonly dailyOffers: readonly SkinOffer[];
  readonly dailySecondsRemaining: number;
  readonly bundles: readonly BundleOffer[];
  /** Night Market offers, present only when the event is active. */
  readonly nightMarket: readonly NightMarketOffer[] | null;
}

export interface NightMarketOffer extends SkinOffer {
  readonly discountPercent: number;
  readonly discountedCostVp: number;
}

/** A skin the user has favorited; we alert when it appears in the daily store. */
export interface FavoriteSkin {
  readonly skinId: string;
  readonly skinName: string;
  readonly weaponName: string;
  readonly displayIcon: string | null;
  /** All skin-level UUIDs for this skin — store offers reference levels, not the base skin. */
  readonly levelIds: readonly string[];
  readonly addedAt: number;
}
