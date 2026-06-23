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
  readonly levels: readonly { readonly uuid: string; readonly displayName: string }[];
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
