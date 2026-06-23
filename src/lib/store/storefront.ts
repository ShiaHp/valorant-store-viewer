import type { RiotSession, Storefront } from "@lib/types";

/**
 * Fetches and resolves the storefront for the current session.
 *
 * The raw Riot response references content by UUID only (SingleItemOffers,
 * FeaturedBundle.Bundles, BonusStore). This client:
 *   1. calls our proxy (/api/riot/store) which forwards to the PD endpoint,
 *   2. joins the UUIDs against valorant-api.com assets (see lib/riot/assets.ts),
 *   3. returns a display-ready `Storefront`.
 *
 * Implemented by VSV-4 (proxy) + VSV-5 (resolve/join). This is the contract.
 */
export async function fetchStorefront(session: RiotSession): Promise<Storefront> {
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
  if (!res.ok) throw new Error(`storefront proxy ${res.status}`);
  return (await res.json()) as Storefront;
}
