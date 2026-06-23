/**
 * Server-side completion of the Riot OAuth (implicit-grant) login. Runs ONLY in
 * the /api/riot/auth route (Node runtime). Persists nothing: the access token
 * arrives from the browser (extracted from the pasted redirect URL) and we trade
 * it for the entitlements token, PUUID, region/shard, and client version, then
 * hand the assembled session straight back. The user's password is never seen by
 * this app — it was entered on Riot's own login page.
 *
 * `fetchImpl` is injectable so the flow is unit-testable without real network.
 */
import type { RiotSession, Shard } from "@lib/types";
import { AUTH, VALORANT_API } from "./endpoints";
import { expiryFromAccessToken, puuidFromAccessToken } from "./auth";

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const DEFAULT_TTL_MS = 60 * 60 * 1000; // ≈1h fallback if the JWT carries no exp claim

/** Riot affinity region → the four PD storefront shards. */
const REGION_TO_SHARD: Record<string, Shard> = {
  na: "na",
  latam: "na",
  br: "na",
  eu: "eu",
  ap: "ap",
  kr: "kr",
};

/** Map a Riot affinity region string to a storefront shard (defaults to "na"). */
export function regionToShard(region: string): Shard {
  return REGION_TO_SHARD[region.toLowerCase()] ?? "na";
}

const JSON_HEADERS: Record<string, string> = {
  "Content-Type": "application/json",
  Accept: "application/json",
};

/** Step: access token → entitlements token. */
async function fetchEntitlementsToken(accessToken: string, fetchImpl: FetchLike): Promise<string> {
  const res = await fetchImpl(AUTH.entitlement, {
    method: "POST",
    headers: { ...JSON_HEADERS, Authorization: `Bearer ${accessToken}` },
    body: "{}",
  });
  if (!res.ok) throw new Error(`entitlements request failed (${res.status})`);
  const json = (await res.json()) as { entitlements_token?: unknown };
  if (typeof json.entitlements_token !== "string") {
    throw new Error("entitlements response missing entitlements_token");
  }
  return json.entitlements_token;
}

/** Step: resolve the player's live affinity region → shard via riot-geo. */
async function fetchShard(accessToken: string, idToken: string, fetchImpl: FetchLike): Promise<Shard> {
  const res = await fetchImpl(AUTH.geo, {
    method: "PUT",
    headers: { ...JSON_HEADERS, Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ id_token: idToken }),
  });
  if (!res.ok) throw new Error(`geo request failed (${res.status})`);
  const json = (await res.json()) as { affinities?: { live?: unknown } };
  const live = json.affinities?.live;
  return regionToShard(typeof live === "string" ? live : "na");
}

/** Live Riot client version — the storefront rejects a stale X-Riot-ClientVersion. */
async function fetchClientVersion(fetchImpl: FetchLike): Promise<string> {
  const res = await fetchImpl(VALORANT_API.version);
  if (!res.ok) throw new Error(`client version request failed (${res.status})`);
  const json = (await res.json()) as { data?: { riotClientVersion?: unknown } };
  const version = json.data?.riotClientVersion;
  if (typeof version !== "string") throw new Error("could not read riotClientVersion");
  return version;
}

/**
 * Given the OAuth tokens from the redirect, assemble the full session:
 * entitlements token, PUUID (JWT `sub`), shard (via geo), client version, expiry.
 */
export async function completeSession(
  accessToken: string,
  idToken: string,
  fetchImpl: FetchLike = fetch,
  now: number = Date.now(),
): Promise<RiotSession> {
  const [entitlementsToken, shard, clientVersion] = await Promise.all([
    fetchEntitlementsToken(accessToken, fetchImpl),
    fetchShard(accessToken, idToken, fetchImpl),
    fetchClientVersion(fetchImpl),
  ]);
  return {
    accessToken,
    entitlementsToken,
    puuid: puuidFromAccessToken(accessToken),
    shard,
    clientVersion,
    expiresAt: expiryFromAccessToken(accessToken) ?? now + DEFAULT_TTL_MS,
  };
}
