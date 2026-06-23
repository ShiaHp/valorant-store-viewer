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
  /** Exchange access token → entitlements token. */
  entitlement: "https://entitlements.auth.riotgames.com/api/token/v1",
  /** Returns the PUUID (`sub`) for the authed user. */
  userInfo: "https://auth.riotgames.com/userinfo",
  /** Resolve the player's affinity/shard. PUT with the id_token. */
  geo: "https://riot-geo.pas.si.riotgames.com/pas/v1/product/valorant",
} as const;

/**
 * Riot OAuth (implicit-grant) authorize URL. The user opens this in their browser,
 * signs in on Riot's OWN page (their password never touches this app), and Riot
 * redirects to `http://localhost/redirect#access_token=…&id_token=…`.
 *
 * `client_id=riot-client` is the Riot Client's public OAuth client — the token it
 * returns CAN read the storefront (unlike the public RSO/Developer API). Its
 * redirect_uri is pinned to `http://localhost/redirect`; custom URIs are rejected,
 * which is why a deployed web app captures the token via paste rather than a
 * callback. `prompt=login` always shows the login screen.
 */
export const RIOT_AUTHORIZE_URL =
  "https://auth.riotgames.com/authorize" +
  "?redirect_uri=http%3A%2F%2Flocalhost%2Fredirect" +
  "&client_id=riot-client" +
  "&response_type=token%20id_token" +
  "&nonce=1" +
  "&scope=openid%20link%20ban%20lol_region%20account" +
  "&prompt=login";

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

/** valorant-api item-type UUID for weapon skin levels — used by the owned-items query. */
export const SKIN_LEVEL_ITEM_TYPE = "e7c63390-eda7-46e0-bb7a-a6abdacd2433";

/** Player-owned entitlements of a given item type (e.g. owned skin levels). */
export function ownedEntitlements(shard: Shard, puuid: string, itemTypeId: string): string {
  return `${pdHost(shard)}/store/v1/entitlements/${encodeURIComponent(puuid)}/${itemTypeId}`;
}

/** Live client version (no auth, CORS-friendly). */
export const VALORANT_API = {
  version: "https://valorant-api.com/v1/version",
  weapons: "https://valorant-api.com/v1/weapons",
  skins: "https://valorant-api.com/v1/weapons/skins",
  skinLevels: "https://valorant-api.com/v1/weapons/skinlevels",
  bundles: "https://valorant-api.com/v1/bundles",
  contentTiers: "https://valorant-api.com/v1/contenttiers",
  // Bundle accessories — needed to name/illustrate non-skin bundle items.
  buddies: "https://valorant-api.com/v1/buddies",
  sprays: "https://valorant-api.com/v1/sprays",
  playerCards: "https://valorant-api.com/v1/playercards",
  playerTitles: "https://valorant-api.com/v1/playertitles",
} as const;
