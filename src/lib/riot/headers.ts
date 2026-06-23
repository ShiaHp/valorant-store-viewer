import type { RiotSession } from "@lib/types";

/**
 * Headers the PD storefront endpoint requires. Missing X-Riot-ClientVersion or
 * X-Riot-ClientPlatform causes a 400/403.
 */

/** Base64 of the PC client platform descriptor the game sends. */
export const CLIENT_PLATFORM = Buffer.from(
  JSON.stringify({
    platformType: "PC",
    platformOS: "Windows",
    platformOSVersion: "10.0.19042.1.256.64bit",
    platformChipset: "Unknown",
  }),
).toString("base64");

export function storefrontHeaders(session: RiotSession): Record<string, string> {
  return {
    Authorization: `Bearer ${session.accessToken}`,
    "X-Riot-Entitlements-JWT": session.entitlementsToken,
    "X-Riot-ClientVersion": session.clientVersion,
    "X-Riot-ClientPlatform": CLIENT_PLATFORM,
    "Content-Type": "application/json",
  };
}

/**
 * NEVER log these values. Use this when you must emit a debug line that
 * references a token so secrets don't leak into logs.
 */
export function redactToken(token: string): string {
  if (token.length <= 8) return "***";
  return `${token.slice(0, 4)}…${token.slice(-4)}`;
}
