import { describe, expect, it } from "vitest";
import { FRIENDLY, extractTokensFromUri, parseAuthResponse } from "./authFlow";

describe("extractTokensFromUri", () => {
  it("reads access_token and id_token from the fragment", () => {
    const uri =
      "https://playvalorant.com/opt_in#access_token=AAA.BBB.CCC&scope=account&id_token=ID123&expires_in=3600";
    expect(extractTokensFromUri(uri)).toEqual({ accessToken: "AAA.BBB.CCC", idToken: "ID123" });
  });

  it("returns null when there is no fragment", () => {
    expect(extractTokensFromUri("https://playvalorant.com/opt_in")).toBeNull();
  });

  it("returns null when access_token is absent", () => {
    expect(extractTokensFromUri("https://x/#id_token=only")).toBeNull();
  });

  it("tolerates a missing id_token", () => {
    expect(extractTokensFromUri("https://x/#access_token=T")).toEqual({
      accessToken: "T",
      idToken: null,
    });
  });
});

describe("parseAuthResponse", () => {
  it("returns tokens on a success response", () => {
    const json = {
      type: "response",
      response: { parameters: { uri: "https://x/#access_token=ACCESS&id_token=ID" } },
    };
    expect(parseAuthResponse(json)).toEqual({ kind: "tokens", accessToken: "ACCESS", idToken: "ID" });
  });

  it("returns multifactor with email and method", () => {
    const json = { type: "multifactor", multifactor: { email: "a***@b.com", method: "email" } };
    expect(parseAuthResponse(json)).toEqual({
      kind: "multifactor",
      email: "a***@b.com",
      method: "email",
    });
  });

  it("treats type:auth as bad credentials", () => {
    expect(parseAuthResponse({ type: "auth", error: "auth_failure" })).toEqual({
      kind: "error",
      message: FRIENDLY.badCreds,
    });
  });

  it("uses the MFA-specific message when the code is rejected", () => {
    expect(parseAuthResponse({ type: "auth" }, { mfa: true })).toEqual({
      kind: "error",
      message: FRIENDLY.mfaInvalid,
    });
  });

  it("maps rate_limited to a friendly message", () => {
    expect(parseAuthResponse({ error: "rate_limited" })).toEqual({
      kind: "error",
      message: FRIENDLY.rateLimit,
    });
  });

  it("returns a generic error for unrecognized shapes", () => {
    expect(parseAuthResponse(null)).toEqual({ kind: "error", message: FRIENDLY.generic });
    expect(parseAuthResponse({ type: "response" })).toEqual({
      kind: "error",
      message: FRIENDLY.generic,
    });
  });
});
