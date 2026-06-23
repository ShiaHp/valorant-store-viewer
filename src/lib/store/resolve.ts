/**
 * Pure resolution (VSV-5): join the raw Riot storefront (UUID-only) against
 * valorant-api.com assets to produce a display-ready `Storefront`.
 *
 * No I/O here — the caller (storefront.ts) fetches both the raw store and the
 * asset lists, builds the index maps, and hands them in. That keeps this logic
 * fully unit-testable and lets the asset lists be cached aggressively.
 */
import type {
  BundleItem,
  BundleOffer,
  NightMarketOffer,
  SkinLevel,
  SkinOffer,
  SkinTier,
  Storefront,
} from "@lib/types";
import type { AccessoryAsset, BundleAsset, SkinAsset } from "@lib/riot/assets";
import { indexByLevel } from "@lib/riot/assets";
import {
  type RawBundle,
  type RawBundleItem,
  type RawStorefront,
  type RawStoreOffer,
  itemTypeLabel,
  vpCost,
} from "./rawStore";

/** Pre-built lookup maps the resolver joins against. */
export interface ResolverAssets {
  readonly skinByLevel: Map<string, SkinAsset>;
  readonly skinByUuid: Map<string, SkinAsset>;
  readonly weaponNameByLevel: Map<string, string>;
  readonly tiers: Map<string, SkinTier>;
  readonly bundles: Map<string, BundleAsset>;
  /** Non-skin bundle items (buddies, sprays, cards, titles) by UUID/level UUID. */
  readonly accessories: Map<string, AccessoryAsset>;
  /** Skin-level UUIDs the player already owns (for the "Owned" markers). */
  readonly ownedLevelIds: ReadonlySet<string>;
}

/** Convenience builder for the index maps from raw asset lists. */
export function buildResolverAssets(args: {
  readonly skins: readonly SkinAsset[];
  readonly weaponNameByLevel: Map<string, string>;
  readonly tiers: Map<string, SkinTier>;
  readonly bundles: Map<string, BundleAsset>;
  readonly accessories?: Map<string, AccessoryAsset>;
  readonly ownedLevelIds?: ReadonlySet<string>;
}): ResolverAssets {
  const skinByUuid = new Map<string, SkinAsset>();
  for (const skin of args.skins) skinByUuid.set(skin.uuid, skin);
  return {
    skinByLevel: indexByLevel(args.skins),
    skinByUuid,
    weaponNameByLevel: args.weaponNameByLevel,
    tiers: args.tiers,
    bundles: args.bundles,
    accessories: args.accessories ?? new Map(),
    ownedLevelIds: args.ownedLevelIds ?? new Set(),
  };
}

function tierFor(skin: SkinAsset | undefined, assets: ResolverAssets): SkinTier | null {
  if (!skin?.contentTierUuid) return null;
  return assets.tiers.get(skin.contentTierUuid) ?? null;
}

/** Pick the showcase video: the offered level's clip, else any level that has one. */
function videoFor(skin: SkinAsset | undefined, levelId?: string): string | null {
  if (!skin) return null;
  const exact = levelId ? skin.levels.find((l) => l.uuid === levelId)?.streamedVideo : null;
  if (exact) return exact;
  return skin.levels.find((l) => l.streamedVideo)?.streamedVideo ?? null;
}

/** All of a skin's levels as selectable entries (Level 1, Level 2, …) with their videos. */
function levelsFor(skin: SkinAsset | undefined): SkinLevel[] {
  if (!skin) return [];
  return skin.levels.map((l, i) => ({ name: `Level ${i + 1}`, video: l.streamedVideo ?? null }));
}

/** A skin's color variants (chromas) as selectable entries (Variant 1, 2, …). */
function variantsFor(skin: SkinAsset | undefined): SkinLevel[] {
  if (!skin?.chromas) return [];
  return skin.chromas.map((c, i) => ({
    name: `Variant ${i + 1}`,
    video: c.streamedVideo ?? null,
    swatch: c.swatch ?? null,
  }));
}

/** Resolve one daily skin offer. Returns null when we can't even identify the level. */
function resolveOffer(offer: RawStoreOffer, assets: ResolverAssets): SkinOffer | null {
  const levelId = offer.Rewards?.[0]?.ItemID ?? offer.OfferID;
  if (!levelId) return null;
  const skin = assets.skinByLevel.get(levelId);
  return {
    offerId: offer.OfferID ?? levelId,
    skinId: skin?.uuid ?? levelId,
    skinLevelId: levelId,
    skinName: skin?.displayName ?? "Unknown skin",
    weaponName: assets.weaponNameByLevel.get(levelId) ?? "",
    displayIcon: skin?.displayIcon ?? null,
    video: videoFor(skin, levelId),
    levels: levelsFor(skin),
    variants: variantsFor(skin),
    tier: tierFor(skin, assets),
    costVp: vpCost(offer.Cost),
    owned: assets.ownedLevelIds.has(levelId),
  };
}

/** Daily store. Prefers the priced `SingleItemStoreOffers`; falls back to bare level IDs. */
export function resolveDailyOffers(raw: RawStorefront, assets: ResolverAssets): SkinOffer[] {
  const panel = raw.SkinsPanelLayout;
  const priced = panel?.SingleItemStoreOffers ?? [];
  if (priced.length > 0) {
    return priced.map((o) => resolveOffer(o, assets)).filter((o): o is SkinOffer => o !== null);
  }
  const levelIds = panel?.SingleItemOffers ?? [];
  return levelIds
    .map((levelId) => resolveOffer({ OfferID: levelId, Rewards: [{ ItemID: levelId }] }, assets))
    .filter((o): o is SkinOffer => o !== null);
}

function resolveBundleItem(item: RawBundleItem, assets: ResolverAssets): BundleItem {
  const itemId = item.Item?.ItemID ?? "";
  // Weapon skins are referenced by base-skin UUID (sometimes a level UUID);
  // everything else (buddies, sprays, cards, titles) lives in the accessory map.
  const skin = assets.skinByUuid.get(itemId) ?? assets.skinByLevel.get(itemId);
  const accessory = skin ? undefined : assets.accessories.get(itemId);
  const name = skin?.displayName ?? (accessory?.name || "");
  return {
    itemId,
    // Never leave a bundle chip blank — fall back to the item-type label.
    name: name || itemTypeLabel(item.Item?.ItemTypeID),
    displayIcon: skin?.displayIcon ?? accessory?.displayIcon ?? null,
    video: videoFor(skin),
    levels: levelsFor(skin),
    variants: variantsFor(skin),
    costVp: item.BasePrice ?? 0,
    owned: skin ? skin.levels.some((l) => assets.ownedLevelIds.has(l.uuid)) : false,
  };
}

function positiveOrNull(n: number): number | null {
  return n > 0 ? n : null;
}

function resolveBundle(raw: RawBundle, fallbackSeconds: number, assets: ResolverAssets): BundleOffer {
  const bundleId = raw.DataAssetID ?? raw.ID ?? "";
  const asset = assets.bundles.get(bundleId);
  return {
    bundleId,
    name: asset?.displayName ?? "Featured bundle",
    displayIcon: asset?.displayIcon ?? null,
    totalBaseCostVp: positiveOrNull(vpCost(raw.TotalBaseCost)),
    totalDiscountedCostVp: positiveOrNull(vpCost(raw.TotalDiscountedCost)),
    secondsRemaining: raw.DurationRemainingInSeconds ?? fallbackSeconds,
    items: (raw.Items ?? []).map((i) => resolveBundleItem(i, assets)),
  };
}

export function resolveBundles(raw: RawStorefront, assets: ResolverAssets): BundleOffer[] {
  const featured = raw.FeaturedBundle;
  const fallback = featured?.BundleRemainingDurationInSeconds ?? 0;
  return (featured?.Bundles ?? []).map((b) => resolveBundle(b, fallback, assets));
}

/**
 * Night Market (VSV-9). Returns null when the event isn't active (no BonusStore
 * or no offers) so the UI can hide the section entirely. Each offer carries the
 * original VP (from the base offer), the discount %, and the discounted VP.
 */
export function resolveNightMarket(raw: RawStorefront, assets: ResolverAssets): NightMarketOffer[] | null {
  const offers = raw.BonusStore?.BonusStoreOffers ?? [];
  if (offers.length === 0) return null;

  const resolved: NightMarketOffer[] = [];
  for (const bonus of offers) {
    if (!bonus.Offer) continue;
    const base = resolveOffer(bonus.Offer, assets);
    if (!base) continue;
    resolved.push({
      ...base,
      discountPercent: bonus.DiscountPercent ?? 0,
      discountedCostVp: vpCost(bonus.DiscountCosts),
    });
  }
  return resolved.length > 0 ? resolved : null;
}

/** Top-level resolution: daily store, bundles, and Night Market when active. */
export function resolveStorefront(raw: RawStorefront, assets: ResolverAssets): Storefront {
  return {
    dailyOffers: resolveDailyOffers(raw, assets),
    dailySecondsRemaining: raw.SkinsPanelLayout?.SingleItemOffersRemainingDurationInSeconds ?? 0,
    bundles: resolveBundles(raw, assets),
    nightMarket: resolveNightMarket(raw, assets),
  };
}
