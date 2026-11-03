import { describe, expect, it } from "vitest";

import {
  advanceHalftoneStreak,
  createHalftoneStreak,
  getHalftoneLevel,
  getStreakIntensity,
  HALFTONE_LEVELS,
} from "@/util/halftone-util";

const streak = {
  row: 10,
  thickness: 4,
  length: 20,
  speed: 10,
  head: 30,
  seed: 1,
};

describe("halftone-util", () => {
  it("줄무늬 머리에서 가장 밝고 꼬리 · 줄 바깥은 0 이다", () => {
    expect(getStreakIntensity(streak, 30, 10)).toBe(1);
    expect(getStreakIntensity(streak, 20, 10)).toBe(0.5);
    expect(getStreakIntensity(streak, 30, 30)).toBe(0);
    expect(getStreakIntensity(streak, 31, 10)).toBe(0);
    expect(getStreakIntensity(streak, 5, 10)).toBe(0);
  });

  it("단계는 0 ~ HALFTONE_LEVELS 사이 정수다", () => {
    for (let col = 0; col < 40; col++) {
      const level = getHalftoneLevel([streak], col, 10, 40, 3);
      expect(Number.isInteger(level)).toBe(true);
      expect(level).toBeGreaterThanOrEqual(0);
      expect(level).toBeLessThanOrEqual(HALFTONE_LEVELS);
    }
    expect(getHalftoneLevel([streak], 0, 0, 40, 3)).toBe(0);
  });

  it("앞으로 움직이다 화면을 완전히 벗어나면 왼쪽에서 새로 시작한다", () => {
    expect(advanceHalftoneStreak(streak, 0.5, 40, 30).head).toBe(35);

    const passed = { ...streak, head: 61 };
    const next = advanceHalftoneStreak(passed, 0.5, 40, 30, () => 0.5);
    expect(next).toEqual(createHalftoneStreak(40, 30, () => 0.5));
    expect(next.head).toBeLessThanOrEqual(0);
  });
});
