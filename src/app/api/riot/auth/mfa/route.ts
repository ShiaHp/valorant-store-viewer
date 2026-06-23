import { NextResponse } from "next/server";
import type { AuthResult, Shard } from "@lib/types";
import type { CookieJar } from "@lib/riot/cookies";
import { completeSession, submitMfaCode } from "@lib/riot/authServer";
import { FRIENDLY } from "@lib/riot/authFlow";
import { MFA_COOKIE, mfaCookieClearOptions } from "@lib/riot/mfaCookie";

/**
 * Stateless MFA proxy (VSV-3) — step 3 of the unofficial flow.
 *
 * Resumes the Riot session started by /api/riot/auth using the jar stashed in the
 * httpOnly `vsv_mfa` cookie, submits the 2FA code, and (on success) returns the
 * full session. The jar cookie is cleared regardless of outcome so it can't be
 * replayed. Persists nothing server-side.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface StashedJar {
  readonly jar: CookieJar;
  readonly shard: Shard;
}

function readStash(raw: string | undefined): StashedJar | null {
  if (!raw) return null;
  try {
    const json = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Partial<StashedJar>;
    if (typeof json.jar !== "object" || json.jar === null) return null;
    if (typeof json.shard !== "string") return null;
    return { jar: json.jar as CookieJar, shard: json.shard as Shard };
  } catch {
    return null;
  }
}

/** Clear the one-shot MFA cookie on the given response. */
function clearMfaCookie(res: NextResponse): void {
  res.cookies.set(MFA_COOKIE, "", mfaCookieClearOptions());
}

function errorResponse(message: string, status = 200): NextResponse {
  const res = NextResponse.json<AuthResult>({ type: "error", message }, { status });
  clearMfaCookie(res);
  return res;
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Invalid request.", 400);
  }

  const code = (body as { code?: unknown })?.code;
  if (typeof code !== "string" || code.trim().length === 0) {
    return errorResponse("Enter the verification code.", 400);
  }

  // Next's cookie parser surfaces our httpOnly stash here; page JS never sees it.
  const stash = readStash(request.headers.get("cookie")?.match(/vsv_mfa=([^;]+)/)?.[1]);
  if (!stash) {
    return errorResponse("Your sign-in attempt expired. Start over.", 440);
  }

  let step;
  try {
    step = await submitMfaCode(code.trim(), stash.jar);
  } catch {
    return errorResponse(FRIENDLY.generic, 502);
  }

  if (step.result.kind !== "tokens") {
    const message = step.result.kind === "error" ? step.result.message : FRIENDLY.mfaInvalid;
    return errorResponse(message);
  }

  try {
    const session = await completeSession(step.result.accessToken, stash.shard);
    const res = NextResponse.json<AuthResult>({ type: "success", session });
    clearMfaCookie(res);
    return res;
  } catch {
    return errorResponse(FRIENDLY.generic, 502);
  }
}
