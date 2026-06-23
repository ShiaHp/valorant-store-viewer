import { NextResponse } from "next/server";
import type { AuthResult, Shard } from "@lib/types";
import { completeSession, startLogin } from "@lib/riot/authServer";
import { FRIENDLY } from "@lib/riot/authFlow";
import { MFA_COOKIE, mfaCookieSetOptions } from "@lib/riot/mfaCookie";

/**
 * Stateless auth proxy — steps 1+2 of the unofficial flow (VSV-2), plus the 2FA
 * hand-off (VSV-3).
 *
 * Forwards the cookie handshake + username/password PUT to auth.riotgames.com,
 * carrying the Set-Cookie jar across the two calls WITHIN this request. Returns
 * { type:'success', session } | { type:'multifactor', … } | { type:'error', … }.
 *
 * On 'multifactor', the cookie jar is stashed in an httpOnly cookie (never
 * readable by page JS) so /api/riot/auth/mfa can resume the same Riot session on
 * the next request. Nothing is persisted server-side.
 */
export const runtime = "nodejs"; // needs Node fetch + cookie handling, not edge
export const dynamic = "force-dynamic";

const SHARDS: readonly Shard[] = ["na", "eu", "ap", "kr"];

interface LoginBody {
  readonly username: string;
  readonly password: string;
  readonly shard: Shard;
}

function parseBody(body: unknown): LoginBody | null {
  if (typeof body !== "object" || body === null) return null;
  const { username, password, shard } = body as Record<string, unknown>;
  if (typeof username !== "string" || username.trim().length === 0) return null;
  if (typeof password !== "string" || password.length === 0) return null;
  if (typeof shard !== "string" || !SHARDS.includes(shard as Shard)) return null;
  return { username, password, shard: shard as Shard };
}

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

  const creds = parseBody(body);
  if (!creds) return errorResponse("Enter a username, password, and region.", 400);

  let step;
  try {
    step = await startLogin({ username: creds.username, password: creds.password });
  } catch {
    return errorResponse(FRIENDLY.generic, 502);
  }

  if (step.result.kind === "error") {
    return errorResponse(step.result.message);
  }

  if (step.result.kind === "multifactor") {
    const res = NextResponse.json<AuthResult>({
      type: "multifactor",
      email: step.result.email,
      method: step.result.method,
    });
    // Stash the jar + chosen shard for the follow-up /mfa request. httpOnly so
    // page JS can never read these sensitive Riot cookies.
    const payload = Buffer.from(
      JSON.stringify({ jar: step.jar, shard: creds.shard }),
      "utf8",
    ).toString("base64");
    res.cookies.set(MFA_COOKIE, payload, mfaCookieSetOptions());
    return res;
  }

  // kind === "tokens"
  try {
    const session = await completeSession(step.result.accessToken, creds.shard);
    return NextResponse.json<AuthResult>({ type: "success", session });
  } catch {
    return errorResponse(FRIENDLY.generic, 502);
  }
}
