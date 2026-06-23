import type { AuthResult, Shard } from "@lib/types";

/**
 * Unofficial Riot client auth flow (browser → our /api/riot/auth proxy → Riot).
 *
 * Flow:
 *   1. POST  /api/v1/authorization      — cookie handshake (AUTH_COOKIE_BODY)
 *   2. PUT   /api/v1/authorization      — { type:'auth', username, password }
 *        → redirect URI fragment contains access_token   (success)
 *        → { type:'multifactor' }                         (2FA required)
 *   3. PUT   /api/v1/authorization      — { type:'multifactor', code }  (if 2FA)
 *   4. POST  entitlements/token/v1      — access_token → entitlements_token
 *   5. decode access_token JWT `sub`    — PUUID
 *   6. PUT   riot-geo                    — resolve shard (or user-selected)
 *
 * Because the cookie jar must persist across steps 1–3, the SERVER proxy owns
 * the jar within a single request/response; the browser only ever sees the
 * resulting tokens. Tokens are returned to the browser and stored there only.
 *
 * NOTE: This module defines the client-side contract. The actual fetch dance is
 * implemented in the API routes under src/app/api/riot/*. See PRD §4 + the
 * VSV-2 / VSV-3 issues for the full implementation tasks.
 */

export interface LoginInput {
  readonly username: string;
  readonly password: string;
  readonly shard: Shard;
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const res = await fetch("/api/riot/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return (await res.json()) as AuthResult;
}

export async function submitMfa(code: string): Promise<AuthResult> {
  const res = await fetch("/api/riot/auth/mfa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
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
