import { NextResponse } from "next/server";

/**
 * Stateless auth proxy — step 1+2 of the unofficial flow.
 *
 * Forwards the cookie handshake + username/password PUT to auth.riotgames.com,
 * carries the Set-Cookie jar across the two calls WITHIN this single request,
 * and returns either { type:'success', session } | { type:'multifactor' } |
 * { type:'error' }. Stores nothing.
 *
 * Implementation tracked by VSV-2. This stub keeps the build green and documents
 * the contract (see src/lib/riot/auth.ts and src/lib/riot/endpoints.ts).
 */
export const runtime = "nodejs"; // needs Node fetch + cookie handling, not edge

export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    { type: "error", message: "Auth proxy not implemented yet (VSV-2)." },
    { status: 501 },
  );
}
