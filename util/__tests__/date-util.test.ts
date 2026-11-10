import { describe, expect, it } from "vitest";

import {
  dateToYmdStr,
  formatDateWithDayAndDot,
  getSafeDayDifference,
} from "@/util/date-util";

describe("date-util", () => {
  it("dateToYmdStr 은 로컬 날짜를 yyyy-MM-dd 로 만든다", () => {
    expect(dateToYmdStr(new Date(2025, 0, 27))).toBe("2025-01-27");
    expect(dateToYmdStr(new Date(2025, 0, 27), ".")).toBe("2025.01.27");
    expect(dateToYmdStr(null)).toBe("");
  });

  it("formatDateWithDayAndDot 은 요일을 붙인다", () => {
    expect(formatDateWithDayAndDot(new Date(2025, 0, 27))).toBe(
      "2025.01.27(월)",
    );
    expect(formatDateWithDayAndDot("not-a-date")).toBe("");
  });

  it("getSafeDayDifference 는 시간을 무시하고 일수만 센다", () => {
    expect(
      getSafeDayDifference(new Date(2025, 0, 1, 23), new Date(2025, 0, 3, 1)),
    ).toBe(2);
    expect(getSafeDayDifference(null, new Date())).toBe(0);
  });
});
