import { NextResponse } from "next/server";
import type { Shard } from "@lib/types";
import { storefrontV3 } from "@lib/riot/endpoints";
import { storefrontHeaders } from "@lib/riot/headers";

/**
 * Stateless storefront proxy (VSV-4).
 *
 * Receives { shard, puuid, accessToken, entitlementsToken, clientVersion } from
 * the browser and forwards POST /store/v3/storefront/{puuid} to the PD host with
 * the required Riot headers (see src/lib/riot/headers.ts). Returns the RAW store
 * JSON with the upstream status — UUID→asset resolution happens browser-side
 * (VSV-5). Tokens pass through this request only; nothing is persisted.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SHARDS: readonly Shard[] = ["na", "eu", "ap", "kr"];

interface StoreBody {
  readonly shard: Shard;
  readonly puuid: string;
  readonly accessToken: string;
  readonly entitlementsToken: string;
  readonly clientVersion: string;
}

function parseBody(body: unknown): StoreBody | null {
  if (typeof body !== "object" || body === null) return null;
  const b = body as Record<string, unknown>;
  if (typeof b.shard !== "string" || !SHARDS.includes(b.shard as Shard)) return null;
  for (const key of ["puuid", "accessToken", "entitlementsToken", "clientVersion"] as const) {
    if (typeof b[key] !== "string" || (b[key] as string).length === 0) return null;
  }
  return {
    shard: b.shard as Shard,
    puuid: b.puuid as string,
    accessToken: b.accessToken as string,
    entitlementsToken: b.entitlementsToken as string,
    clientVersion: b.clientVersion as string,
  };
}

/** Map upstream failures to friendly messages without leaking tokens. */
function friendlyFor(status: number): string {
  if (status === 400) return "Riot rejected the request — your client version may be stale. Re-sign in.";
  if (status === 401 || status === 403) return "Your session expired. Please sign in again.";
  if (status === 404) return "No storefront found for this account.";
  return "Couldn't load your store right now. Please try again.";
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const data = parseBody(body);
  if (!data) {
    return NextResponse.json({ error: "Missing session details. Please sign in again." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(storefrontV3(data.shard, data.puuid), {
      method: "POST",
      headers: storefrontHeaders({
        accessToken: data.accessToken,
        entitlementsToken: data.entitlementsToken,
        clientVersion: data.clientVersion,
        puuid: data.puuid,
        shard: data.shard,
        expiresAt: 0,
      }),
      body: "{}",
    });
  } catch {
    return NextResponse.json({ error: "Couldn't reach Riot. Please try again." }, { status: 502 });
  }

  if (!upstream.ok) {
    return NextResponse.json({ error: friendlyFor(upstream.status) }, { status: upstream.status });
  }

  const store = await upstream.json().catch(() => null);
  if (store === null) {
    return NextResponse.json({ error: "Riot returned an unreadable store." }, { status: 502 });
  }
  return NextResponse.json(store);
}
