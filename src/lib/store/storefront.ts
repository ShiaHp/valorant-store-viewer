import type { RiotSession, Storefront } from "@lib/types";
import {
  fetchAccessories,
  fetchBundles,
  fetchContentTiers,
  fetchSkins,
  fetchWeapons,
  indexWeaponNameByLevel,
} from "@lib/riot/assets";
import type { RawStorefront } from "./rawStore";
import { buildResolverAssets, resolveStorefront } from "./resolve";

/**
 * Fetches and resolves the storefront for the current session.
 *
 *   1. calls our proxy (/api/riot/store) which forwards to the PD endpoint (VSV-4),
 *   2. joins the raw UUIDs against valorant-api.com assets (VSV-5),
 *   3. returns a display-ready `Storefront`.
 *
 * Asset lists are large and effectively static; the browser should cache them
 * (see assets.ts note). This function fetches them per call — a caching layer is
 * a later optimization and out of scope for the resolve contract.
 */

async function fetchRawStore(session: RiotSession): Promise<RawStorefront> {
  const res = await fetch("/api/riot/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      shard: session.shard,
      puuid: session.puuid,
      accessToken: session.accessToken,
      entitlementsToken: session.entitlementsToken,
      clientVersion: session.clientVersion,
    }),
  });
  if (!res.ok) {
    const message = await res
      .json()
      .then((j: { error?: string }) => j.error)
      .catch(() => null);
    throw new Error(message ?? `Couldn't load your store (${res.status}).`);
  }
  return (await res.json()) as RawStorefront;
}

/**
 * Owned skin-level UUIDs, for the "Owned" markers. Best-effort: a failure here
 * must NOT block the store, so we swallow errors and return an empty set.
 */
export async function fetchOwnedSkinLevels(session: RiotSession): Promise<Set<string>> {
  try {
    const res = await fetch("/api/riot/owned", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shard: session.shard,
        puuid: session.puuid,
        accessToken: session.accessToken,
        entitlementsToken: session.entitlementsToken,
        clientVersion: session.clientVersion,
      }),
    });
    if (!res.ok) return new Set();
    const json = (await res.json()) as { ownedLevelIds?: unknown };
    return new Set(Array.isArray(json.ownedLevelIds) ? (json.ownedLevelIds as string[]) : []);
  } catch {
    return new Set();
  }
}

export async function fetchStorefront(session: RiotSession): Promise<Storefront> {
  const [raw, skins, weapons, tiers, bundles, accessories, ownedLevelIds] = await Promise.all([
    fetchRawStore(session),
    fetchSkins(),
    fetchWeapons(),
    fetchContentTiers(),
    fetchBundles(),
    fetchAccessories(),
    fetchOwnedSkinLevels(session),
  ]);

  const assets = buildResolverAssets({
    skins,
    weaponNameByLevel: indexWeaponNameByLevel(weapons),
    tiers,
    bundles,
    accessories,
    ownedLevelIds,
  });
  return resolveStorefront(raw, assets);
}
