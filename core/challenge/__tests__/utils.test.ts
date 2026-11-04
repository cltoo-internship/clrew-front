import { describe, expect, it } from "vitest";

import { CertifiableRace, CertifiableWeek } from "@/core/challenge/types";
import {
  findInitialWeek,
  formatDistanceInput,
  formatDurationClock,
  formatDurationInput,
  getCardColorIndex,
  getCardFigures,
  getDistanceSizeStep,
  getSelectableRaceIds,
  isCertificationClosed,
  parseDuration,
} from "@/core/challenge/utils";

const createRace = (
  raceId: number,
  overrides: Partial<CertifiableRace> = {},
): CertifiableRace => ({
  raceId,
  name: `대회 ${raceId}`,
  startAt: "2026-11-15T08:00:00",
  myCertificationCount: 0,
  requiredCount: 3,
  certifiedTodayByMe: false,
  weekAchievedByMe: false,
  ...overrides,
});

const createWeek = (
  weekNumber: number,
  races: CertifiableRace[],
): CertifiableWeek => ({ weekNumber, missionTitle: "미션", races });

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

  it("formatDurationClock 은 시:분:초를 항상 두 자리로 쓴다", () => {
    expect(formatDurationClock(1788)).toBe("00:29:48");
    expect(formatDurationClock(4120)).toBe("01:08:40");
  });

  it("getCardFigures 는 카드에 표시할 값을 만든다", () => {
    expect(
      getCardFigures({
        distanceKm: 5.2,
        durationSeconds: 1788,
        runDate: "2026-10-27",
      }),
    ).toEqual({
      distance: "5.20",
      clock: "00:29:48",
      pace: `5'44"`,
      date: "2026.10.27",
      monthDay: "10.27",
    });
  });

  it("getDistanceSizeStep 은 자릿수가 늘수록 커지고 3 에서 멈춘다", () => {
    expect(getDistanceSizeStep("5.20")).toBe(0);
    expect(getDistanceSizeStep("42.20")).toBe(1);
    expect(getDistanceSizeStep("100.00")).toBe(2);
    expect(getDistanceSizeStep("1000.00")).toBe(3);
    expect(getDistanceSizeStep("10000.00")).toBe(3);
  });

  it("findInitialWeek 는 preset 대회가 든 주차를 돌려준다", () => {
    const sixthWeek = createWeek(6, [createRace(1), createRace(2)]);
    const fourthWeek = createWeek(4, [createRace(3)]);
    const weeks = [sixthWeek, fourthWeek];

    expect(findInitialWeek(weeks, 3)).toBe(fourthWeek);
    expect(findInitialWeek(weeks, null)).toBeNull();
    expect(findInitialWeek(weeks, 99)).toBeNull();
  });

  it("getSelectableRaceIds 는 오늘 인증했거나 이번 주를 달성한 대회를 뺀다", () => {
    const week = createWeek(6, [
      createRace(1),
      createRace(2, { certifiedTodayByMe: true }),
      createRace(3, { weekAchievedByMe: true }),
      createRace(4),
    ]);

    expect(getSelectableRaceIds(week)).toEqual([1, 4]);
  });

  it("getCardColorIndex 는 범위 밖의 값을 0번 색으로 바꾼다", () => {
    expect(getCardColorIndex("LIGHTNING", 2)).toBe(2);
    expect(getCardColorIndex("LIGHTNING", 3)).toBe(0);
    expect(getCardColorIndex("BASIC", 2)).toBe(0);
    expect(getCardColorIndex("BASIC", undefined)).toBe(0);
  });
});
