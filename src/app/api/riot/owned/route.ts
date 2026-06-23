import { NextResponse } from "next/server";
import type { Shard } from "@lib/types";
import { SKIN_LEVEL_ITEM_TYPE, ownedEntitlements } from "@lib/riot/endpoints";
import { storefrontHeaders } from "@lib/riot/headers";

/**
 * Stateless owned-items proxy. Forwards GET /store/v1/entitlements/{puuid}/{skinType}
 * to the PD host and returns the player's owned skin-level UUIDs, so the UI can
 * badge store/bundle items the player already owns. Tokens pass through this
 * request only; nothing is persisted.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SHARDS: readonly Shard[] = ["na", "eu", "ap", "kr"];

interface OwnedBody {
  readonly shard: Shard;
  readonly puuid: string;
  readonly accessToken: string;
  readonly entitlementsToken: string;
  readonly clientVersion: string;
}

function parseBody(body: unknown): OwnedBody | null {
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

/** Pull owned level UUIDs from the entitlements payload (tolerant of casing). */
function ownedLevelIds(payload: unknown): string[] {
  if (typeof payload !== "object" || payload === null) return [];
  const list = (payload as { Entitlements?: unknown; entitlements?: unknown }).Entitlements ??
    (payload as { entitlements?: unknown }).entitlements;
  if (!Array.isArray(list)) return [];
  const ids: string[] = [];
  for (const e of list) {
    const itemId = (e as { ItemID?: unknown })?.ItemID;
    if (typeof itemId === "string") ids.push(itemId);
  }
  return ids;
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
    return NextResponse.json({ error: "Missing session details." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(ownedEntitlements(data.shard, data.puuid, SKIN_LEVEL_ITEM_TYPE), {
      method: "GET",
      headers: storefrontHeaders({
        accessToken: data.accessToken,
        entitlementsToken: data.entitlementsToken,
        clientVersion: data.clientVersion,
        puuid: data.puuid,
        shard: data.shard,
        expiresAt: 0,
      }),
    });
  } catch {
    return NextResponse.json({ error: "Couldn't reach Riot." }, { status: 502 });
  }

  if (!upstream.ok) {
    return NextResponse.json({ error: "Couldn't load your collection." }, { status: upstream.status });
  }

  const payload = await upstream.json().catch(() => null);
  return NextResponse.json({ ownedLevelIds: ownedLevelIds(payload) });
}
