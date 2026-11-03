import { describe, expect, it } from "vitest";

import {
  formatDistanceInput,
  formatDurationInput,
  isCertificationClosed,
  parseDuration,
} from "@/core/challenge/utils";

describe("challenge utils", () => {
  it("formatDurationInput 은 숫자만 받아 시:분:초 자리에 콜론을 넣는다", () => {
    expect(formatDurationInput("")).toBe("");
    expect(formatDurationInput("1")).toBe("1");
    expect(formatDurationInput("12")).toBe("12");
    expect(formatDurationInput("123")).toBe("12:3");
    expect(formatDurationInput("002848")).toBe("00:28:48");
    expect(formatDurationInput("00:28:48")).toBe("00:28:48");
    expect(formatDurationInput("0028489")).toBe("00:28:48");
    expect(formatDurationInput("12:")).toBe("12");
  });

  it("formatDistanceInput 은 소수점 하나와 소수 둘째 자리까지만 남긴다", () => {
    expect(formatDistanceInput("5")).toBe("5");
    expect(formatDistanceInput("5.")).toBe("5.");
    expect(formatDistanceInput("5.205")).toBe("5.20");
    expect(formatDistanceInput("1..5")).toBe("1.5");
    expect(formatDistanceInput("1.2.3")).toBe("1.23");
    expect(formatDistanceInput("10km")).toBe("10");
  });

  it("parseDuration 은 다 채워진 시:분:초만 초로 바꾼다", () => {
    expect(parseDuration("00:28:48")).toBe(1728);
    expect(parseDuration("01:08:40")).toBe(4120);
    expect(parseDuration("00:00:00")).toBeNull();
    expect(parseDuration("00:60:00")).toBeNull();
    expect(parseDuration("00:28:60")).toBeNull();
    expect(parseDuration("28:48")).toBeNull();
  });

  it("isCertificationClosed 는 서버가 준 마감 일시가 지나야 true 다", () => {
    const isClosedAt = (now: string) =>
      isCertificationClosed("2026-11-15T23:59:00", new Date(now));

    expect(isClosedAt("2026-11-15T08:00:00")).toBe(false);
    expect(isClosedAt("2026-11-15T23:59:00")).toBe(false);
    expect(isClosedAt("2026-11-16T00:00:00")).toBe(true);
  });
});
