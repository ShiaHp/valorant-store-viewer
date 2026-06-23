/**
 * Server-side orchestration of the unofficial Riot auth dance. Runs ONLY inside
 * the /api/riot/auth* route handlers (Node runtime). Persists nothing: the cookie
 * jar lives for the duration of the request (or, across the MFA hop, in an
 * httpOnly cookie the browser carries back — never readable by page JS).
 *
 * `fetchImpl` is injectable so the flow can be unit-tested without real network.
 */
import type { RiotSession, Shard } from "@lib/types";
import { AUTH, AUTH_COOKIE_BODY, VALORANT_API } from "./endpoints";
import { type CookieJar, mergeSetCookies, readSetCookies, serializeCookies } from "./cookies";
import { type AuthFlowResult, parseAuthResponse } from "./authFlow";
import { expiryFromAccessToken, puuidFromAccessToken } from "./auth";

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const DEFAULT_TTL_MS = 60 * 60 * 1000; // ≈1h fallback if the JWT has no exp claim

/**
 * User-Agent the rso-auth endpoint expects from the game client. A browser UA is
 * rejected; this mimics RiotClient. Version drift is tolerated by the endpoint.
 */
const RIOT_USER_AGENT =
  "RiotClient/63.0.9.4909983.4789131 rso-auth (Windows;10;;Professional, x64)";

const JSON_HEADERS: Record<string, string> = {
  "Content-Type": "application/json",
  Accept: "application/json",
  "User-Agent": RIOT_USER_AGENT,
};

export interface FlowStep {
  readonly result: AuthFlowResult;
  readonly jar: CookieJar;
}

/** Step 1+2: cookie handshake, then submit username/password. */
export async function startLogin(
  creds: { readonly username: string; readonly password: string },
  fetchImpl: FetchLike = fetch,
): Promise<FlowStep> {
  const handshake = await fetchImpl(AUTH.authorization, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(AUTH_COOKIE_BODY),
  });
  let jar = mergeSetCookies({}, readSetCookies(handshake));

  const auth = await fetchImpl(AUTH.authorization, {
    method: "PUT",
    headers: { ...JSON_HEADERS, Cookie: serializeCookies(jar) },
    body: JSON.stringify({
      type: "auth",
      username: creds.username,
      password: creds.password,
      remember: false,
      language: "en_US",
    }),
  });
  jar = mergeSetCookies(jar, readSetCookies(auth));
  const json = await auth.json().catch(() => null);
  return { result: parseAuthResponse(json), jar };
}

/** Step 3: submit a multifactor code using the jar carried over from startLogin. */
export async function submitMfaCode(
  code: string,
  jar: CookieJar,
  fetchImpl: FetchLike = fetch,
): Promise<FlowStep> {
  const res = await fetchImpl(AUTH.authorization, {
    method: "PUT",
    headers: { ...JSON_HEADERS, Cookie: serializeCookies(jar) },
    body: JSON.stringify({ type: "multifactor", code, rememberDevice: false }),
  });
  const nextJar = mergeSetCookies(jar, readSetCookies(res));
  const json = await res.json().catch(() => null);
  return { result: parseAuthResponse(json, { mfa: true }), jar: nextJar };
}

/** Step 4: exchange the access token for the entitlements token. */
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
 * Steps 4–6: given a fresh access token + chosen shard, assemble the full session
 * (entitlements token, puuid, client version, expiry). `now` is injectable for tests.
 */
export async function completeSession(
  accessToken: string,
  shard: Shard,
  fetchImpl: FetchLike = fetch,
  now: number = Date.now(),
): Promise<RiotSession> {
  const [entitlementsToken, clientVersion] = await Promise.all([
    fetchEntitlementsToken(accessToken, fetchImpl),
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
