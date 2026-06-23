import { describe, expect, it } from "vitest";
import { mergeSetCookies, serializeCookies } from "./cookies";

describe("mergeSetCookies", () => {
  it("parses name=value, dropping attributes", () => {
    const jar = mergeSetCookies({}, ["asid=abc123; Path=/; HttpOnly; Secure"]);
    expect(jar).toEqual({ asid: "abc123" });
  });

  it("merges multiple cookies and overrides earlier values", () => {
    const jar = mergeSetCookies({ asid: "old", clid: "x" }, [
      "asid=new; Path=/",
      "tdid=t1; Secure",
    ]);
    expect(jar).toEqual({ asid: "new", clid: "x", tdid: "t1" });
  });

  it("ignores malformed entries", () => {
    const jar = mergeSetCookies({}, ["", "noequals", "=novalue", "ok=1"]);
    expect(jar).toEqual({ ok: "1" });
  });

  it("does not mutate the input jar", () => {
    const input = { a: "1" };
    mergeSetCookies(input, ["b=2"]);
    expect(input).toEqual({ a: "1" });
  });
});

describe("serializeCookies", () => {
  it("joins pairs into a Cookie header value", () => {
    expect(serializeCookies({ asid: "abc", clid: "z" })).toBe("asid=abc; clid=z");
  });

  it("returns empty string for an empty jar", () => {
    expect(serializeCookies({})).toBe("");
  });
});
