import { describe, expect, it } from "vitest";
import type { SkinAsset, WeaponAsset } from "@lib/riot/assets";
import type { SkinTier } from "@lib/types";
import { buildCatalog, filterCatalog, toFavorite } from "./catalog";

const skins: SkinAsset[] = [
  {
    uuid: "skin-prime",
    displayName: "Prime Vandal",
    displayIcon: "prime.png",
    contentTierUuid: "tier-1",
    levels: [{ uuid: "lvl-prime-1", displayName: "Prime Vandal" }],
  },
  {
    uuid: "skin-standard",
    displayName: "Standard Phantom",
    displayIcon: "std.png",
    contentTierUuid: null,
    levels: [{ uuid: "lvl-std-1", displayName: "Standard Phantom" }],
  },
  {
    uuid: "skin-art",
    displayName: "Aristocrat Sheriff",
    displayIcon: null, // no art → dropped
    contentTierUuid: null,
    levels: [],
  },
];

const weapons: WeaponAsset[] = [
  {
    uuid: "w-vandal",
    displayName: "Vandal",
    skins: [{ uuid: "skin-prime", displayName: "Prime Vandal", levels: [{ uuid: "lvl-prime-1" }] }],
  },
];

const tiers = new Map<string, SkinTier>([
  ["tier-1", { name: "Premium", highlightColor: "#fff", displayIcon: null }],
]);

describe("buildCatalog", () => {
  const catalog = buildCatalog({ skins, weapons, tiers });

  it("drops standard skins and skins with no art", () => {
    expect(catalog.map((c) => c.skinId)).toEqual(["skin-prime"]);
  });

  it("attaches weapon name, level ids, and tier", () => {
    expect(catalog[0]).toEqual({
      skinId: "skin-prime",
      skinName: "Prime Vandal",
      weaponName: "Vandal",
      displayIcon: "prime.png",
      video: null,
      levels: [{ name: "Level 1", video: null }],
      variants: [],
      levelIds: ["lvl-prime-1"],
      tier: { name: "Premium", highlightColor: "#fff", displayIcon: null },
    });
  });
});

describe("filterCatalog", () => {
  const catalog = buildCatalog({ skins, weapons, tiers });

  it("returns all entries for an empty query", () => {
    expect(filterCatalog(catalog, "  ")).toHaveLength(1);
  });

  it("matches on skin name", () => {
    expect(filterCatalog(catalog, "prime")).toHaveLength(1);
  });

  it("matches on weapon name", () => {
    expect(filterCatalog(catalog, "vandal")).toHaveLength(1);
  });

  it("returns nothing when no match", () => {
    expect(filterCatalog(catalog, "zzz")).toHaveLength(0);
  });
});

describe("toFavorite", () => {
  it("carries all level ids and a timestamp", () => {
    const [skin] = buildCatalog({ skins, weapons, tiers });
    expect(toFavorite(skin!, 1234)).toEqual({
      skinId: "skin-prime",
      skinName: "Prime Vandal",
      weaponName: "Vandal",
      displayIcon: "prime.png",
      levelIds: ["lvl-prime-1"],
      addedAt: 1234,
    });
  });
});
