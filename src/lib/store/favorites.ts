import type { FavoriteSkin, SkinOffer, Storefront } from "@lib/types";

/**
 * Favorites persistence — browser localStorage only (no backend).
 * Key is namespaced so multiple Riot accounts on one browser don't collide.
 */
const KEY = (puuid: string) => `vsv:favorites:${puuid}`;

export function loadFavorites(puuid: string): readonly FavoriteSkin[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(KEY(puuid));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as FavoriteSkin[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(puuid: string, favorites: readonly FavoriteSkin[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY(puuid), JSON.stringify(favorites));
}

export function addFavorite(
  current: readonly FavoriteSkin[],
  skin: FavoriteSkin,
): readonly FavoriteSkin[] {
  if (current.some((f) => f.skinId === skin.skinId)) return current;
  return [...current, skin];
}

export function removeFavorite(
  current: readonly FavoriteSkin[],
  skinId: string,
): readonly FavoriteSkin[] {
  return current.filter((f) => f.skinId !== skinId);
}

/**
 * Build a favorite from a store/night-market offer. The offer carries only the
 * offered level, so we seed `levelIds` with it — enough to keep matching this
 * skin in shop. (Browsing the catalog stores all levels; dedup is by skinId.)
 */
export function favoriteFromOffer(offer: SkinOffer, now: number): FavoriteSkin {
  return {
    skinId: offer.skinId,
    skinName: offer.skinName,
    weaponName: offer.weaponName,
    displayIcon: offer.displayIcon,
    levelIds: [offer.skinLevelId],
    addedAt: now,
  };
}

/**
 * Returns the favorites that are present in today's daily store.
 * A store offer references a skin *level* UUID, so we match against levelIds.
 */
export function favoritesInStore(
  favorites: readonly FavoriteSkin[],
  store: Storefront,
): readonly FavoriteSkin[] {
  const offeredLevels = new Set(store.dailyOffers.map((o) => o.skinLevelId));
  return favorites.filter((fav) => fav.levelIds.some((lvl) => offeredLevels.has(lvl)));
}
