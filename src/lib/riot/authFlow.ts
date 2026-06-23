/**
 * Pure parsing for the Riot OAuth redirect.
 *
 * After the user signs in on Riot's page, Riot redirects to
 * `http://localhost/redirect#access_token=…&id_token=…`. The tokens live in the
 * URL *fragment*. This module extracts them from the pasted URL and never logs
 * or echoes the tokens.
 */

export const FRIENDLY = {
  noTokens:
    "Couldn't find a token in that URL. Paste the full address from the Riot redirect (it contains '#access_token=').",
  generic: "Couldn't complete sign-in with Riot. Please try again.",
} as const;

/**
 * Parse `access_token` (and optional `id_token`) from a Riot redirect URL.
 * Tolerates the user pasting just the fragment (or query) instead of the full URL.
 */
export function extractTokensFromUri(uri: string): { accessToken: string; idToken: string } | null {
  const trimmed = uri.trim();
  if (!trimmed) return null;

  // Prefer the fragment; fall back to a query string or a bare param blob.
  let blob = "";
  const hashIdx = trimmed.indexOf("#");
  if (hashIdx !== -1) blob = trimmed.slice(hashIdx + 1);
  else if (trimmed.includes("=")) blob = trimmed.replace(/^\?/, "");
  if (!blob) return null;

  const params = new URLSearchParams(blob);
  const accessToken = params.get("access_token");
  if (!accessToken) return null;
  return { accessToken, idToken: params.get("id_token") ?? "" };
}
