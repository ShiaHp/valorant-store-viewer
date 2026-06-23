import type { AuthResult } from "@lib/types";

/**
 * Riot OAuth (implicit-grant) login (browser → our /api/riot/auth proxy → Riot).
 *
 * The user signs in on Riot's own page (see RIOT_AUTHORIZE_URL) and pastes the
 * resulting redirect URL — which carries `#access_token=…&id_token=…` — back into
 * the app. We forward that URL to the proxy, which extracts the tokens and trades
 * them for the entitlements token, PUUID, shard, and client version. The user's
 * password is never seen by this app; the tokens are returned to the browser and
 * stored there only.
 */
export async function login(redirectUrl: string): Promise<AuthResult> {
  const res = await fetch("/api/riot/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: redirectUrl }),
  });
  return (await res.json()) as AuthResult;
}

/** Decode a JWT payload without verifying (we never trust it for auth — only read claims). */
function decodeJwtPayload(token: string): Record<string, unknown> {
  const payload = token.split(".")[1];
  if (!payload) throw new Error("malformed access token");
  // JWT uses base64url; Buffer's base64 decoder tolerates the url alphabet in Node.
  return JSON.parse(Buffer.from(payload, "base64").toString("utf8")) as Record<string, unknown>;
}

/** Extract the PUUID (`sub` claim) from the access-token JWT. */
export function puuidFromAccessToken(accessToken: string): string {
  const sub = decodeJwtPayload(accessToken).sub;
  if (typeof sub !== "string" || sub.length === 0) throw new Error("access token missing sub claim");
  return sub;
}

/**
 * Epoch-ms expiry of the access token from its `exp` claim (seconds → ms).
 * Returns null when the claim is absent or malformed so callers can fall back to
 * a conservative default (≈1h).
 */
export function expiryFromAccessToken(accessToken: string): number | null {
  try {
    const exp = decodeJwtPayload(accessToken).exp;
    return typeof exp === "number" && Number.isFinite(exp) ? exp * 1000 : null;
  } catch {
    return null;
  }
}
