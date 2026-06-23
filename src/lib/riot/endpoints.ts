import type { Shard } from "@lib/types";

/**
 * Canonical Riot endpoint map for the UNOFFICIAL in-game client flow.
 *
 * ⚠️ These are internal Riot endpoints, not the public RSO/Developer API. They are
 * what the game client itself uses. Browsers cannot call them directly (CORS +
 * required cookies/headers), so all of these are reached through our own
 * stateless Next.js API-route proxy under /api/riot/*.
 *
 * Reference: community-maintained docs at https://github.com/techchrism/valorant-api-docs
 */

export const AUTH = {
  /** Cookie/authorization handshake (establishes asid cookie). POST then PUT. */
  authorization: "https://auth.riotgames.com/api/v1/authorization",
  /** Exchange access token → entitlements token. */
  entitlement: "https://entitlements.auth.riotgames.com/api/token/v1",
  /** Returns the PUUID (`sub`) for the authed user. */
  userInfo: "https://auth.riotgames.com/userinfo",
  /** Resolve the player's affinity/shard. PUT with the id_token. */
  geo: "https://riot-geo.pas.si.riotgames.com/pas/v1/product/valorant",
} as const;

/** play-valorant-web-prod authorization request body (step 1 of the cookie flow). */
export const AUTH_COOKIE_BODY = {
  client_id: "play-valorant-web-prod",
  nonce: "1",
  redirect_uri: "https://playvalorant.com/opt_in",
  response_type: "token id_token",
  scope: "account openid",
} as const;

/** Player Data (PD) host per shard — serves the storefront. */
export function pdHost(shard: Shard): string {
  return `https://pd.${shard}.a.pvp.net`;
}

/**
 * Storefront endpoint. The current contract is POST /store/v3/storefront/{puuid}
 * with an empty JSON body; the older GET /store/v2/storefront/{puuid} may still
 * work but is deprecated. Prefer v3.
 */
export function storefrontV3(shard: Shard, puuid: string): string {
  // Encode the puuid — it originates from the browser, so this prevents path or
  // query injection into the PD URL (defense-in-depth; a real puuid is UUID-safe).
  return `${pdHost(shard)}/store/v3/storefront/${encodeURIComponent(puuid)}`;
}

/** Live client version (no auth, CORS-friendly). */
export const VALORANT_API = {
  version: "https://valorant-api.com/v1/version",
  weapons: "https://valorant-api.com/v1/weapons",
  skins: "https://valorant-api.com/v1/weapons/skins",
  skinLevels: "https://valorant-api.com/v1/weapons/skinlevels",
  bundles: "https://valorant-api.com/v1/bundles",
  contentTiers: "https://valorant-api.com/v1/contenttiers",
} as const;
