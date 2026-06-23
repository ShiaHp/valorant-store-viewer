import { NextResponse } from "next/server";

/**
 * Stateless storefront proxy.
 *
 * Receives { shard, puuid, accessToken, entitlementsToken, clientVersion } from
 * the browser, forwards POST /store/v3/storefront/{puuid} to the PD host with the
 * required Riot headers (see src/lib/riot/headers.ts), and returns the raw store
 * JSON (or the resolved Storefront — see VSV-5). Stores nothing; tokens pass
 * through this request only.
 *
 * Implementation tracked by VSV-4.
 */
export const runtime = "nodejs";

export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    { error: "Store proxy not implemented yet (VSV-4)." },
    { status: 501 },
  );
}
