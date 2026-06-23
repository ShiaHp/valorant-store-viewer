import { describe, expect, it } from "vitest";
import type { AccessoryAsset, SkinAsset, BundleAsset } from "@lib/riot/assets";
import type { SkinTier } from "@lib/types";
import { buildResolverAssets, resolveDailyOffers, resolveNightMarket, resolveStorefront } from "./resolve";
import type { RawStorefront } from "./rawStore";
import { VP_CURRENCY } from "./rawStore";

const TIER_UUID = "tier-deluxe";

const vandalPrime: SkinAsset = {
  uuid: "skin-prime-vandal",
  displayName: "Prime Vandal",
  displayIcon: "https://media/prime-vandal.png",
  contentTierUuid: TIER_UUID,
  levels: [
    { uuid: "lvl-prime-vandal-1", displayName: "Prime Vandal", streamedVideo: "https://media/prime-vandal.mp4" },
    { uuid: "lvl-prime-vandal-2", displayName: "Prime Vandal (VFX)", streamedVideo: null },
  ],
};

const tiers = new Map<string, SkinTier>([
  [TIER_UUID, { name: "Deluxe", highlightColor: "#00ffcc", displayIcon: null }],
]);

const bundles = new Map<string, BundleAsset>([
  ["bundle-prime", { uuid: "bundle-prime", displayName: "Prime Collection", displayIcon: "icon.png" }],
]);

const accessories = new Map<string, AccessoryAsset>([
  ["buddy-1", { name: "Prime Buddy", displayIcon: "https://media/buddy.png" }],
]);

const assets = buildResolverAssets({
  skins: [vandalPrime],
  weaponNameByLevel: new Map([
    ["lvl-prime-vandal-1", "Vandal"],
    ["lvl-prime-vandal-2", "Vandal"],
  ]),
  tiers,
  bundles,
  accessories,
});

describe("resolveDailyOffers", () => {
  it("resolves a priced store offer with name, weapon, tier and VP cost", () => {
    const raw: RawStorefront = {
      SkinsPanelLayout: {
        SingleItemStoreOffers: [
          {
            OfferID: "offer-1",
            Cost: { [VP_CURRENCY]: 1775 },
            Rewards: [{ ItemID: "lvl-prime-vandal-1" }],
          },
        ],
      },
    };
    const [offer] = resolveDailyOffers(raw, assets);
    expect(offer).toEqual({
      offerId: "offer-1",
      skinId: "skin-prime-vandal",
      skinLevelId: "lvl-prime-vandal-1",
      skinName: "Prime Vandal",
      weaponName: "Vandal",
      displayIcon: "https://media/prime-vandal.png",
      video: "https://media/prime-vandal.mp4",
      levels: [
        { name: "Level 1", video: "https://media/prime-vandal.mp4" },
        { name: "Level 2", video: null },
      ],
      variants: [],
      tier: { name: "Deluxe", highlightColor: "#00ffcc", displayIcon: null },
      costVp: 1775,
      owned: false,
    });
  });

  it("falls back to SingleItemOffers (level ids only, no cost)", () => {
    const raw: RawStorefront = {
      SkinsPanelLayout: { SingleItemOffers: ["lvl-prime-vandal-2"] },
    };
    const offers = resolveDailyOffers(raw, assets);
    expect(offers).toHaveLength(1);
    expect(offers[0]?.skinLevelId).toBe("lvl-prime-vandal-2");
    expect(offers[0]?.costVp).toBe(0);
  });

  it("resolves chroma variants from a skin's chromas", () => {
    const withChromas = buildResolverAssets({
      skins: [
        { ...vandalPrime, chromas: [{ uuid: "c1" }, { uuid: "c2", streamedVideo: "https://media/v2.mp4" }] },
      ],
      weaponNameByLevel: new Map([["lvl-prime-vandal-1", "Vandal"]]),
      tiers,
      bundles,
    });
    const raw: RawStorefront = {
      SkinsPanelLayout: {
        SingleItemStoreOffers: [{ OfferID: "o", Rewards: [{ ItemID: "lvl-prime-vandal-1" }] }],
      },
    };
    expect(resolveDailyOffers(raw, withChromas)[0]?.variants).toEqual([
      { name: "Variant 1", video: null, swatch: null },
      { name: "Variant 2", video: "https://media/v2.mp4", swatch: null },
    ]);
  });

  it("resolves an unknown level to a placeholder rather than dropping it", () => {
    const raw: RawStorefront = {
      SkinsPanelLayout: {
        SingleItemStoreOffers: [{ OfferID: "o", Rewards: [{ ItemID: "lvl-unknown" }] }],
      },
    };
    const [offer] = resolveDailyOffers(raw, assets);
    expect(offer?.skinName).toBe("Unknown skin");
    expect(offer?.weaponName).toBe("");
    expect(offer?.tier).toBeNull();
  });
});

describe("resolveStorefront", () => {
  it("resolves bundles with name, totals, countdown and items", () => {
    const raw: RawStorefront = {
      SkinsPanelLayout: { SingleItemOffersRemainingDurationInSeconds: 3600 },
      FeaturedBundle: {
        BundleRemainingDurationInSeconds: 100,
        Bundles: [
          {
            DataAssetID: "bundle-prime",
            TotalBaseCost: { [VP_CURRENCY]: 9000 },
            TotalDiscountedCost: { [VP_CURRENCY]: 7000 },
            DurationRemainingInSeconds: 200,
            Items: [{ Item: { ItemID: "skin-prime-vandal" }, BasePrice: 1775 }],
          },
        ],
      },
    };
    const store = resolveStorefront(raw, assets);
    expect(store.dailySecondsRemaining).toBe(3600);
    expect(store.nightMarket).toBeNull();
    expect(store.bundles).toHaveLength(1);
    const bundle = store.bundles[0]!;
    expect(bundle.name).toBe("Prime Collection");
    expect(bundle.totalBaseCostVp).toBe(9000);
    expect(bundle.totalDiscountedCostVp).toBe(7000);
    expect(bundle.secondsRemaining).toBe(200);
    expect(bundle.items[0]).toEqual({
      itemId: "skin-prime-vandal",
      name: "Prime Vandal",
      displayIcon: "https://media/prime-vandal.png",
      video: "https://media/prime-vandal.mp4",
      levels: [
        { name: "Level 1", video: "https://media/prime-vandal.mp4" },
        { name: "Level 2", video: null },
      ],
      variants: [],
      costVp: 1775,
      owned: false,
    });
  });

  it("uses the featured fallback duration when a bundle omits its own", () => {
    const raw: RawStorefront = {
      FeaturedBundle: {
        BundleRemainingDurationInSeconds: 100,
        Bundles: [{ DataAssetID: "bundle-prime" }],
      },
    };
    expect(resolveStorefront(raw, assets).bundles[0]?.secondsRemaining).toBe(100);
  });

  it("names and illustrates bundle items across skins, accessories, and fallbacks", () => {
    const raw: RawStorefront = {
      FeaturedBundle: {
        Bundles: [
          {
            DataAssetID: "bundle-prime",
            Items: [
              { Item: { ItemID: "skin-prime-vandal", ItemTypeID: "e7c63390-eda7-46e0-bb7a-a6abdacd2433" } },
              { Item: { ItemID: "buddy-1", ItemTypeID: "dd3bf334-87f3-40bd-b043-682a57a8dc3a" } },
              { Item: { ItemID: "unknown-x", ItemTypeID: "d5f120f8-ff8c-4aac-92ea-f2b5acbe9475" } },
            ],
          },
        ],
      },
    };
    const items = resolveStorefront(raw, assets).bundles[0]!.items;
    expect(items[0]).toMatchObject({ name: "Prime Vandal", displayIcon: "https://media/prime-vandal.png" });
    expect(items[1]).toMatchObject({ name: "Prime Buddy", displayIcon: "https://media/buddy.png" });
    // Unknown id → never blank; falls back to the item-type label.
    expect(items[2]).toMatchObject({ name: "Spray", displayIcon: null });
  });

  it("flags owned skins in daily offers and bundle items by owned level id", () => {
    const ownedAssets = buildResolverAssets({
      skins: [vandalPrime],
      weaponNameByLevel: new Map(),
      tiers,
      bundles,
      ownedLevelIds: new Set(["lvl-prime-vandal-1"]),
    });
    const raw: RawStorefront = {
      SkinsPanelLayout: {
        SingleItemStoreOffers: [{ OfferID: "o", Rewards: [{ ItemID: "lvl-prime-vandal-1" }] }],
      },
      FeaturedBundle: {
        Bundles: [{ DataAssetID: "bundle-prime", Items: [{ Item: { ItemID: "skin-prime-vandal" } }] }],
      },
    };
    const store = resolveStorefront(raw, ownedAssets);
    expect(store.dailyOffers[0]?.owned).toBe(true);
    // Bundle item owned because one of the skin's levels is owned.
    expect(store.bundles[0]?.items[0]?.owned).toBe(true);
  });

  it("marks items not owned by default (empty owned set)", () => {
    const raw: RawStorefront = {
      SkinsPanelLayout: {
        SingleItemStoreOffers: [{ OfferID: "o", Rewards: [{ ItemID: "lvl-prime-vandal-1" }] }],
      },
    };
    expect(resolveStorefront(raw, assets).dailyOffers[0]?.owned).toBe(false);
  });

  it("yields empty sections for an empty store", () => {
    expect(resolveStorefront({}, assets)).toEqual({
      dailyOffers: [],
      dailySecondsRemaining: 0,
      bundles: [],
      nightMarket: null,
    });
  });
});

describe("resolveNightMarket", () => {
  it("returns null when there is no BonusStore", () => {
    expect(resolveNightMarket({}, assets)).toBeNull();
  });

  it("returns null when BonusStore has no offers", () => {
    expect(resolveNightMarket({ BonusStore: { BonusStoreOffers: [] } }, assets)).toBeNull();
  });

  it("resolves discounted offers with original VP, percent, and discounted VP", () => {
    const raw: RawStorefront = {
      BonusStore: {
        BonusStoreRemainingDurationInSeconds: 500,
        BonusStoreOffers: [
          {
            BonusOfferID: "bonus-1",
            Offer: {
              OfferID: "offer-1",
              Cost: { [VP_CURRENCY]: 1775 },
              Rewards: [{ ItemID: "lvl-prime-vandal-1" }],
            },
            DiscountPercent: 35,
            DiscountCosts: { [VP_CURRENCY]: 1153 },
          },
        ],
      },
    };
    const market = resolveNightMarket(raw, assets);
    expect(market).toHaveLength(1);
    expect(market![0]).toEqual({
      offerId: "offer-1",
      skinId: "skin-prime-vandal",
      skinLevelId: "lvl-prime-vandal-1",
      skinName: "Prime Vandal",
      weaponName: "Vandal",
      displayIcon: "https://media/prime-vandal.png",
      video: "https://media/prime-vandal.mp4",
      levels: [
        { name: "Level 1", video: "https://media/prime-vandal.mp4" },
        { name: "Level 2", video: null },
      ],
      variants: [],
      tier: { name: "Deluxe", highlightColor: "#00ffcc", displayIcon: null },
      costVp: 1775,
      owned: false,
      discountPercent: 35,
      discountedCostVp: 1153,
    });
  });
});
