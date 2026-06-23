/**
 * Pure parsing for the unofficial Riot auth responses.
 *
 * The `PUT /api/v1/authorization` call (credentials OR multifactor code) returns
 * one of three shapes:
 *   - success:     { type:"response", response:{ parameters:{ uri:"...#access_token=…" } } }
 *   - 2FA needed:  { type:"multifactor", multifactor:{ email, method } }
 *   - bad creds:   { type:"auth", error:"auth_failure", ... }  (Riot re-asks for auth)
 *   - rate limit:  { error:"rate_limited" } (or HTTP 429)
 *
 * Tokens live in the URL *fragment* of the redirect uri. This module turns the
 * raw JSON into a typed result and never logs or echoes the tokens.
 */

export const FRIENDLY = {
  badCreds: "Incorrect username or password.",
  rateLimit: "Too many attempts — wait a minute and try again.",
  mfaInvalid: "That code didn't work. Check it and try again.",
  generic: "Couldn't sign in to Riot right now. Please try again.",
} as const;

export type AuthFlowResult =
  | { readonly kind: "tokens"; readonly accessToken: string; readonly idToken: string | null }
  | { readonly kind: "multifactor"; readonly email: string; readonly method: string }
  | { readonly kind: "error"; readonly message: string };

/** Parse the `access_token` (and optional `id_token`) out of a redirect-uri fragment. */
export function extractTokensFromUri(uri: string): { accessToken: string; idToken: string | null } | null {
  const hashIdx = uri.indexOf("#");
  if (hashIdx === -1) return null;
  const params = new URLSearchParams(uri.slice(hashIdx + 1));
  const accessToken = params.get("access_token");
  if (!accessToken) return null;
  return { accessToken, idToken: params.get("id_token") };
}

/** Turn a raw auth-PUT JSON body into a typed result. `mfa` tags 2FA-code failures. */
export function parseAuthResponse(json: unknown, opts?: { readonly mfa?: boolean }): AuthFlowResult {
  if (typeof json !== "object" || json === null) {
    return { kind: "error", message: FRIENDLY.generic };
  }
  const obj = json as Record<string, unknown>;

  if (obj.type === "response") {
    const response = obj.response as { parameters?: { uri?: unknown } } | undefined;
    const uri = response?.parameters?.uri;
    if (typeof uri === "string") {
      const tokens = extractTokensFromUri(uri);
      if (tokens) return { kind: "tokens", ...tokens };
    }
    return { kind: "error", message: FRIENDLY.generic };
  }

  if (obj.type === "multifactor") {
    const mf = obj.multifactor as { email?: unknown; method?: unknown } | undefined;
    return {
      kind: "multifactor",
      email: typeof mf?.email === "string" ? mf.email : "",
      method: typeof mf?.method === "string" ? mf.method : "email",
    };
  }

  if (obj.error === "rate_limited") {
    return { kind: "error", message: FRIENDLY.rateLimit };
  }

  // `type:"auth"` after submitting credentials/code means it was rejected.
  if (obj.type === "auth" || typeof obj.error === "string") {
    return { kind: "error", message: opts?.mfa ? FRIENDLY.mfaInvalid : FRIENDLY.badCreds };
  }

  return { kind: "error", message: FRIENDLY.generic };
}
