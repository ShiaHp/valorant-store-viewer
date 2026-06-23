import { describe, expect, it } from "vitest";
import { expiryFromAccessToken, puuidFromAccessToken } from "./auth";

/** Build a fake JWT (header.payload.sig) with the given payload object. */
function jwt(payload: Record<string, unknown>): string {
  const b64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `eyJhbGciOiJSUzI1NiJ9.${b64}.signature`;
}

describe("puuidFromAccessToken", () => {
  it("extracts the sub claim", () => {
    expect(puuidFromAccessToken(jwt({ sub: "puuid-abc-123" }))).toBe("puuid-abc-123");
  });

  it("throws on a malformed token", () => {
    expect(() => puuidFromAccessToken("not-a-jwt")).toThrow();
  });

  it("throws when sub is missing", () => {
    expect(() => puuidFromAccessToken(jwt({ foo: "bar" }))).toThrow(/sub/);
  });
});

describe("expiryFromAccessToken", () => {
  it("converts the exp claim from seconds to ms", () => {
    expect(expiryFromAccessToken(jwt({ exp: 1_700_000_000 }))).toBe(1_700_000_000_000);
  });

  it("returns null when exp is absent", () => {
    expect(expiryFromAccessToken(jwt({ sub: "x" }))).toBeNull();
  });

  it("returns null on a malformed token instead of throwing", () => {
    expect(expiryFromAccessToken("garbage")).toBeNull();
  });
});
