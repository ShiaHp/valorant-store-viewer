/**
 * Minimal cookie-jar helpers for the server-side Riot auth dance.
 *
 * The unofficial auth flow requires the `asid` (and friends) cookies set by the
 * first authorization call to be replayed on the subsequent PUT(s). Node's global
 * `fetch` does NOT persist cookies, so the proxy route captures Set-Cookie headers
 * into a plain jar and replays them via the `Cookie` request header.
 *
 * The jar is a flat name→value map (we only need the pair, not attributes).
 * Pure functions — no I/O — so they are unit-testable.
 */
export type CookieJar = Readonly<Record<string, string>>;

/** Merge raw `Set-Cookie` header values into the jar, returning a new jar. */
export function mergeSetCookies(jar: CookieJar, setCookies: readonly string[]): CookieJar {
  const next: Record<string, string> = { ...jar };
  for (const raw of setCookies) {
    const pair = raw.split(";", 1)[0];
    if (!pair) continue;
    const eq = pair.indexOf("=");
    if (eq <= 0) continue;
    const name = pair.slice(0, eq).trim();
    const value = pair.slice(eq + 1).trim();
    if (name) next[name] = value;
  }
  return next;
}

/** Serialize the jar into a single `Cookie` request-header value. */
export function serializeCookies(jar: CookieJar): string {
  return Object.entries(jar)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

/**
 * Pull Set-Cookie values off a Response in a runtime-portable way. undici
 * (Node 18.13+/20+) exposes `getSetCookie()`; fall back to the single header.
 */
export function readSetCookies(res: Response): readonly string[] {
  const headers = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof headers.getSetCookie === "function") return headers.getSetCookie();
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}
