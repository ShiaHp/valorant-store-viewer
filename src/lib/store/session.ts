/**
 * Browser-only session persistence (VSV-3, client side).
 *
 * The RiotSession (tokens) lives in localStorage and NOWHERE else — never sent to
 * our server beyond the stateless proxies, never logged. Access tokens last ≈1h;
 * we drop an expired session on load so the UI re-prompts for sign-in.
 */
import type { RiotSession } from "@lib/types";

const KEY = "vsv:session";

/** A small skew so we treat a session about to expire as already expired. */
const EXPIRY_SKEW_MS = 30_000;

export function isSessionExpired(session: Pick<RiotSession, "expiresAt">, now: number): boolean {
  return session.expiresAt - EXPIRY_SKEW_MS <= now;
}

export function saveSession(session: RiotSession): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(session));
}

export function loadSession(now: number = Date.now()): RiotSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as RiotSession;
    if (!session.accessToken || !session.puuid) return null;
    if (isSessionExpired(session, now)) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}
