/**
 * Browse catalog (VSV-7): the full skin list, flattened for the favorites
 * browser. Built by joining valorant-api.com skins + weapons + content tiers.
 *
 * `buildCatalog` is pure (takes already-fetched asset lists) so it's unit-
 * testable; `fetchCatalog` is the thin I/O wrapper the browser calls.
 */
import type { FavoriteSkin, SkinLevel, SkinTier } from "@lib/types";
import {
  type SkinAsset,
  type WeaponAsset,
  fetchContentTiers,
  fetchSkins,
  fetchWeapons,
  indexWeaponNameByLevel,
} from "@lib/riot/assets";

export interface CatalogSkin {
  readonly skinId: string;
  readonly skinName: string;
  readonly weaponName: string;
  readonly displayIcon: string | null;
  /** MP4 showcase clip for this skin (first level with one), when available. */
  readonly video: string | null;
  /** All levels with their videos — for the preview selector. */
  readonly levels: readonly SkinLevel[];
  /** Color variants (chromas) with their videos — for the preview selector. */
  readonly variants: readonly SkinLevel[];
  /** Every skin-level UUID — store offers reference levels, so favorites need them all. */
  readonly levelIds: readonly string[];
  readonly tier: SkinTier | null;
}

/** Skins valorant-api.com lists that aren't real store skins (random favorite, default skins). */
function isRealSkin(skin: SkinAsset): boolean {
  // The "Random Favorite Skin" placeholder and standard (default) skins have no
  // content tier and a name ending in "Standard"/"Random"; keep anything with art.
  if (!skin.displayIcon) return false;
  return !/standard|random/i.test(skin.displayName);
}

export function buildCatalog(args: {
  readonly skins: readonly SkinAsset[];
  readonly weapons: readonly WeaponAsset[];
  readonly tiers: Map<string, SkinTier>;
}): CatalogSkin[] {
  const weaponNameByLevel = indexWeaponNameByLevel(args.weapons);
  return args.skins
    .filter(isRealSkin)
    .map((skin) => {
      const firstLevel = skin.levels[0]?.uuid;
      return {
        skinId: skin.uuid,
        skinName: skin.displayName,
        weaponName: (firstLevel && weaponNameByLevel.get(firstLevel)) || "",
        displayIcon: skin.displayIcon,
        video: skin.levels.find((l) => l.streamedVideo)?.streamedVideo ?? null,
        levels: skin.levels.map((l, i) => ({ name: `Level ${i + 1}`, video: l.streamedVideo ?? null })),
        variants: (skin.chromas ?? []).map((c, i) => ({
          name: `Variant ${i + 1}`,
          video: c.streamedVideo ?? null,
          swatch: c.swatch ?? null,
        })),
        levelIds: skin.levels.map((l) => l.uuid),
        tier: skin.contentTierUuid ? args.tiers.get(skin.contentTierUuid) ?? null : null,
      };
    })
    .sort((a, b) => a.skinName.localeCompare(b.skinName));
}

export async function fetchCatalog(): Promise<CatalogSkin[]> {
  const [skins, weapons, tiers] = await Promise.all([fetchSkins(), fetchWeapons(), fetchContentTiers()]);
  return buildCatalog({ skins, weapons, tiers });
}

/**
 * The catalog is large and static for a session; cache the in-flight promise so
 * the Favorites and Owned tabs share one fetch. Cleared on failure so a retry
 * re-fetches.
 */
let catalogPromise: Promise<CatalogSkin[]> | null = null;
export function fetchCatalogCached(): Promise<CatalogSkin[]> {
  if (!catalogPromise) {
    catalogPromise = fetchCatalog().catch((e) => {
      catalogPromise = null;
      throw e;
    });
  }
  return catalogPromise;
}

/** Case-insensitive search over skin name and weapon name. */
export function filterCatalog(catalog: readonly CatalogSkin[], query: string): CatalogSkin[] {
  const q = query.trim().toLowerCase();
  if (!q) return catalog.slice();
  return catalog.filter(
    (s) => s.skinName.toLowerCase().includes(q) || s.weaponName.toLowerCase().includes(q),
  );
}

/** Convert a catalog entry into a persisted favorite (carrying all level IDs). */
export function toFavorite(skin: CatalogSkin, now: number): FavoriteSkin {
  return {
    skinId: skin.skinId,
    skinName: skin.skinName,
    weaponName: skin.weaponName,
    displayIcon: skin.displayIcon,
    levelIds: skin.levelIds,
    addedAt: now,
  };
}
