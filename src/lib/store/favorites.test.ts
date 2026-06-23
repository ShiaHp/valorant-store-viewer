import { describe, expect, it } from "vitest";
import type { FavoriteSkin, Storefront } from "@lib/types";
import { addFavorite, favoritesInStore, removeFavorite } from "./favorites";

function fav(skinId: string, levelIds: string[]): FavoriteSkin {
  return { skinId, skinName: skinId, weaponName: "Vandal", displayIcon: null, levelIds, addedAt: 0 };
}

const reaver = fav("skin-reaver", ["lvl-reaver-1", "lvl-reaver-2"]);
const prime = fav("skin-prime", ["lvl-prime-1"]);

describe("addFavorite", () => {
  it("appends a new favorite immutably", () => {
    const current = [reaver];
    const next = addFavorite(current, prime);
    expect(next).toHaveLength(2);
    expect(current).toHaveLength(1); // unchanged
  });

  it("is a no-op when the skin is already favorited", () => {
    const current = [reaver];
    expect(addFavorite(current, reaver)).toBe(current);
  });
});

describe("removeFavorite", () => {
  it("removes by skinId immutably", () => {
    const next = removeFavorite([reaver, prime], "skin-reaver");
    expect(next).toEqual([prime]);
  });

  it("leaves the list intact when the id is absent", () => {
    expect(removeFavorite([reaver], "nope")).toEqual([reaver]);
  });
});

describe("favoritesInStore", () => {
  const store: Storefront = {
    dailyOffers: [
      {
        offerId: "o",
        skinId: "skin-prime",
        skinLevelId: "lvl-prime-1",
        skinName: "Prime",
        weaponName: "Vandal",
        displayIcon: null,
        video: null,
        levels: [],
        variants: [],
        tier: null,
        costVp: 1775,
        owned: false,
      },
    ],
    dailySecondsRemaining: 0,
    bundles: [],
    nightMarket: null,
  };

  it("matches a favorite when one of its level ids is offered", () => {
    expect(favoritesInStore([reaver, prime], store)).toEqual([prime]);
  });

  it("returns empty when none match", () => {
    expect(favoritesInStore([reaver], store)).toEqual([]);
  });
});
