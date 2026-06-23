import { VALORANT_API } from "./endpoints";
import type { SkinTier } from "@lib/types";

/**
 * valorant-api.com asset client. This API is public, unauthenticated, and
 * CORS-friendly — so it can be called directly from the browser (no proxy).
 *
 * Responses are large and effectively static; callers should cache them in
 * memory / localStorage and refresh only when the client version changes.
 */

export interface SkinAsset {
  readonly uuid: string;
  readonly displayName: string;
  readonly displayIcon: string | null;
  readonly contentTierUuid: string | null;
  readonly levels: readonly {
    readonly uuid: string;
    readonly displayName: string;
    /** MP4 showcase clip for this level, when valorant-api has one. */
    readonly streamedVideo?: string | null;
  }[];
  /** Color variants (chromas); each may have its own showcase clip + color swatch. */
  readonly chromas?: readonly {
    readonly uuid: string;
    readonly streamedVideo?: string | null;
    /** Small color-swatch image for the variant. */
    readonly swatch?: string | null;
  }[];
}

interface VApiList<T> {
  readonly status: number;
  readonly data: readonly T[];
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`valorant-api ${res.status} for ${url}`);
  return (await res.json()) as T;
}

/** Live Riot client version string — required by the storefront headers. */
export async function fetchClientVersion(): Promise<string> {
  const json = await getJson<{ data: { riotClientVersion: string } }>(VALORANT_API.version);
  return json.data.riotClientVersion;
}

/** All weapon skins, keyed for fast lookup by skin-level UUID. */
export async function fetchSkins(): Promise<readonly SkinAsset[]> {
  const json = await getJson<VApiList<SkinAsset>>(VALORANT_API.skins);
  return json.data;
}

/** Build a Map from skin-level UUID → owning skin, for resolving store offers. */
export function indexByLevel(skins: readonly SkinAsset[]): Map<string, SkinAsset> {
  const idx = new Map<string, SkinAsset>();
  for (const skin of skins) {
    for (const level of skin.levels) idx.set(level.uuid, skin);
  }
  return idx;
}

/** Weapon → skins → levels. The /skins endpoint omits the weapon name, so we read it here. */
export interface WeaponAsset {
  readonly uuid: string;
  readonly displayName: string;
  readonly skins: readonly {
    readonly uuid: string;
    readonly displayName: string;
    readonly levels: readonly { readonly uuid: string }[];
  }[];
}

export async function fetchWeapons(): Promise<readonly WeaponAsset[]> {
  const json = await getJson<VApiList<WeaponAsset>>(VALORANT_API.weapons);
  return json.data;
}

/** Map skin-level UUID → owning weapon's display name (e.g. "Vandal"). */
export function indexWeaponNameByLevel(weapons: readonly WeaponAsset[]): Map<string, string> {
  const idx = new Map<string, string>();
  for (const weapon of weapons) {
    for (const skin of weapon.skins) {
      for (const level of skin.levels) idx.set(level.uuid, weapon.displayName);
    }
  }
  return idx;
}

/** A featured bundle's display metadata from valorant-api.com. */
export interface BundleAsset {
  readonly uuid: string;
  readonly displayName: string;
  readonly displayIcon: string | null;
}

export async function fetchBundles(): Promise<Map<string, BundleAsset>> {
  const json = await getJson<VApiList<BundleAsset>>(VALORANT_API.bundles);
  const map = new Map<string, BundleAsset>();
  for (const b of json.data) map.set(b.uuid, b);
  return map;
}

/** Display info for a non-skin bundle item (buddy, spray, player card, title). */
export interface AccessoryAsset {
  readonly name: string;
  readonly displayIcon: string | null;
}

/** Raw shape shared by valorant-api accessory endpoints (only the fields we read). */
interface RawAccessory {
  readonly uuid: string;
  readonly displayName: string | null;
  readonly displayIcon?: string | null;
  readonly fullIcon?: string | null;
  readonly largeArt?: string | null;
  readonly levels?: readonly { readonly uuid: string }[];
}

function indexAccessories(into: Map<string, AccessoryAsset>, list: readonly RawAccessory[]): void {
  for (const item of list) {
    const entry: AccessoryAsset = {
      name: item.displayName ?? "",
      displayIcon: item.displayIcon ?? item.fullIcon ?? item.largeArt ?? null,
    };
    into.set(item.uuid, entry);
    // Bundle items can reference an accessory by its *level* UUID (e.g. buddies).
    for (const level of item.levels ?? []) into.set(level.uuid, entry);
  }
}

/**
 * Buddies + sprays + player cards + titles, indexed by UUID (and level UUID), so
 * bundle items that aren't weapon skins can still be named and illustrated.
 */
export async function fetchAccessories(): Promise<Map<string, AccessoryAsset>> {
  const [buddies, sprays, cards, titles] = await Promise.all([
    getJson<VApiList<RawAccessory>>(VALORANT_API.buddies),
    getJson<VApiList<RawAccessory>>(VALORANT_API.sprays),
    getJson<VApiList<RawAccessory>>(VALORANT_API.playerCards),
    getJson<VApiList<RawAccessory>>(VALORANT_API.playerTitles),
  ]);
  const map = new Map<string, AccessoryAsset>();
  indexAccessories(map, buddies.data);
  indexAccessories(map, sprays.data);
  indexAccessories(map, cards.data);
  indexAccessories(map, titles.data);
  return map;
}

export async function fetchContentTiers(): Promise<Map<string, SkinTier>> {
  const json = await getJson<VApiList<{ uuid: string; devName: string; highlightColor: string; displayIcon: string | null }>>(
    VALORANT_API.contentTiers,
  );
  const map = new Map<string, SkinTier>();
  for (const t of json.data) {
    map.set(t.uuid, { name: t.devName, highlightColor: t.highlightColor, displayIcon: t.displayIcon });
  }
  return map;
}
