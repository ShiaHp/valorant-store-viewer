import { NextResponse } from "next/server";
import type { AuthResult } from "@lib/types";
import { completeSession } from "@lib/riot/authServer";
import { FRIENDLY, extractTokensFromUri } from "@lib/riot/authFlow";

/**
 * Stateless auth proxy — completes the Riot OAuth redirect login.
 *
 * Receives { url } (the redirect URL the user pasted after signing in on Riot's
 * page), extracts the access/id tokens from its fragment, and trades them for a
 * full session (entitlements, PUUID, shard, client version). Returns
 * { type:'success', session } | { type:'error', message }. Stores nothing; the
 * tokens pass through this request only and are never logged.
 */
export const runtime = "nodejs"; // Node fetch + JWT decode, not edge
export const dynamic = "force-dynamic";

function errorResponse(message: string, status = 200): NextResponse {
  return NextResponse.json<AuthResult>({ type: "error", message }, { status });
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid request.", 400);
  }

  const url = (body as { url?: unknown })?.url;
  if (typeof url !== "string" || url.trim().length === 0) {
    return errorResponse(FRIENDLY.noTokens, 400);
  }

  const tokens = extractTokensFromUri(url);
  if (!tokens) return errorResponse(FRIENDLY.noTokens, 400);

  try {
    const session = await completeSession(tokens.accessToken, tokens.idToken);
    return NextResponse.json<AuthResult>({ type: "success", session });
  } catch {
    // Most failures here mean the token was expired/invalid by the time it was pasted.
    return errorResponse("That sign-in didn't go through — it may have expired. Try signing in again.", 502);
  }
}
