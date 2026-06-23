import { describe, expect, it } from "vitest";
import { formatCountdown } from "./format";

describe("formatCountdown", () => {
  it("shows days, hours, and minutes for multi-day spans", () => {
    // 369h 40m → 15d 9h 40m
    expect(formatCountdown(369 * 3600 + 40 * 60)).toBe("15d 9h 40m");
  });

  it("includes days when ≥ 1 day even with 0 hours", () => {
    expect(formatCountdown(86_400 + 5 * 60)).toBe("1d 0h 5m");
  });

  it("omits days under 24h but keeps hours", () => {
    expect(formatCountdown(33 * 3600 - 86_400 + 40 * 60)).toBe("9h 40m");
    expect(formatCountdown(3 * 3600 + 12 * 60)).toBe("3h 12m");
  });

  it("shows only minutes under an hour", () => {
    expect(formatCountdown(7 * 60)).toBe("7m");
    expect(formatCountdown(0)).toBe("0m");
  });

  it("clamps negative input to 0", () => {
    expect(formatCountdown(-500)).toBe("0m");
  });
});
