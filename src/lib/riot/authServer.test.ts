import { describe, expect, it } from "vitest";
import { regionToShard } from "./authServer";

describe("regionToShard", () => {
  it("maps the four direct shards", () => {
    expect(regionToShard("na")).toBe("na");
    expect(regionToShard("eu")).toBe("eu");
    expect(regionToShard("ap")).toBe("ap");
    expect(regionToShard("kr")).toBe("kr");
  });

  it("folds latam and br onto the na shard", () => {
    expect(regionToShard("latam")).toBe("na");
    expect(regionToShard("br")).toBe("na");
  });

  it("is case-insensitive", () => {
    expect(regionToShard("EU")).toBe("eu");
  });

  it("defaults unknown regions to na", () => {
    expect(regionToShard("antarctica")).toBe("na");
  });
});
