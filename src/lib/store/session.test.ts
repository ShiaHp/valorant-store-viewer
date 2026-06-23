import { describe, expect, it } from "vitest";
import { isSessionExpired } from "./session";

describe("isSessionExpired", () => {
  it("is false well before expiry", () => {
    expect(isSessionExpired({ expiresAt: 1_000_000 }, 500_000)).toBe(false);
  });

  it("is true after expiry", () => {
    expect(isSessionExpired({ expiresAt: 1_000_000 }, 2_000_000)).toBe(true);
  });

  it("treats a session inside the skew window as expired", () => {
    // 10s before expiry, within the 30s skew → expired
    expect(isSessionExpired({ expiresAt: 1_000_000 }, 990_000)).toBe(true);
  });
});
