import { describe, expect, it } from "vitest";
import { extractTokensFromUri } from "./authFlow";

describe("extractTokensFromUri", () => {
  it("reads access_token and id_token from a full redirect URL", () => {
    const uri =
      "http://localhost/redirect#access_token=AAA.BBB.CCC&scope=account&id_token=ID123&expires_in=3600";
    expect(extractTokensFromUri(uri)).toEqual({ accessToken: "AAA.BBB.CCC", idToken: "ID123" });
  });

  it("tolerates a pasted bare fragment (no scheme/host)", () => {
    expect(extractTokensFromUri("access_token=T&id_token=I")).toEqual({
      accessToken: "T",
      idToken: "I",
    });
  });

  it("tolerates a leading '?' query blob", () => {
    expect(extractTokensFromUri("?access_token=T")).toEqual({ accessToken: "T", idToken: "" });
  });

  it("defaults id_token to empty string when absent", () => {
    expect(extractTokensFromUri("http://localhost/redirect#access_token=T")).toEqual({
      accessToken: "T",
      idToken: "",
    });
  });

  it("returns null when there is no access_token", () => {
    expect(extractTokensFromUri("http://localhost/redirect#id_token=only")).toBeNull();
  });

  it("returns null for empty or token-less input", () => {
    expect(extractTokensFromUri("   ")).toBeNull();
    expect(extractTokensFromUri("https://playvalorant.com/opt_in")).toBeNull();
  });
});
