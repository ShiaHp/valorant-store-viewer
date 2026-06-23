/**
 * The one-shot httpOnly cookie that carries the in-flight Riot auth jar from
 * /api/riot/auth (when 2FA is required) to /api/riot/auth/mfa. It holds sensitive
 * Riot session cookies, so it is httpOnly (never readable by page JS), scoped to
 * the auth routes, short-lived, and Secure in production.
 *
 * Lives in lib/ — not a route file — because Next route modules may only export
 * handlers and a fixed set of config values.
 */
export const MFA_COOKIE = "vsv_mfa";

const MFA_COOKIE_TTL_S = 600;

interface CookieOptions {
  readonly httpOnly: true;
  readonly secure: boolean;
  readonly sameSite: "lax";
  readonly path: string;
  readonly maxAge: number;
}

function baseOptions(maxAge: number): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/riot/auth",
    maxAge,
  };
}

/** Options for writing the stash cookie. */
export function mfaCookieSetOptions(): CookieOptions {
  return baseOptions(MFA_COOKIE_TTL_S);
}

/** Options for clearing the stash cookie (maxAge 0). */
export function mfaCookieClearOptions(): CookieOptions {
  return baseOptions(0);
}
