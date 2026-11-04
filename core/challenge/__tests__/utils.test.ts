import { describe, expect, it } from "vitest";

import {
  CertifiableRace,
  CertifiableWeek,
  CertificationCardDraft,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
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
  getWeekProgressKey,
  parseDuration,
  toCardPreviewData,
  toCertificationPayload,
  toCertificationRequest,
  validateCardImage,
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

const createDraft = (
  overrides: Partial<CertificationCardDraft> = {},
): CertificationCardDraft => ({
  template: "PHOTO",
  colorIndex: 0,
  record: DEFAULT_CARD_RECORD,
  stickers: [{ stickerKey: "PROUD_1", x: 50, y: 50, scale: 1, rotation: 0 }],
  ...overrides,
});

const createFile = (type: string, size = 1) => {
  const file = new File(["x"], "file", { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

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

  it("toCertificationPayload 사진 카드는 기록, 스티커, 사진을 보내고 색은 null 이다", () => {
    const draft = createDraft();
    const image = createFile("image/png");

    expect(toCertificationPayload(draft, image)).toEqual({
      card: {
        template: "PHOTO",
        colorIndex: null,
        record: draft.record,
        stickers: draft.stickers,
      },
      image,
    });
  });

  it("toCertificationPayload 템플릿은 색만 보내고 사진을 골랐어도 보내지 않는다", () => {
    const draft = createDraft({ template: "LIGHTNING", colorIndex: 2 });

    expect(toCertificationPayload(draft, createFile("image/png"))).toEqual({
      card: {
        template: "LIGHTNING",
        colorIndex: 2,
        record: null,
        stickers: [],
      },
      image: null,
    });
  });

  it("toCardPreviewData 는 입력값과 오늘 날짜로 카드 값을 만든다", () => {
    expect(
      toCardPreviewData(
        { distanceKm: "5.20", duration: "00:29:48" },
        "blob:photo",
        new Date(2026, 9, 27),
      ),
    ).toEqual({
      imageUrl: "blob:photo",
      runDate: "2026-10-27",
      distanceKm: 5.2,
      durationSeconds: 1788,
    });
  });

  it("toCardPreviewData 는 입력이 없으면 0 으로 둔다", () => {
    expect(
      toCardPreviewData(
        { distanceKm: "", duration: "" },
        null,
        new Date(2026, 9, 27),
      ),
    ).toMatchObject({ distanceKm: 0, durationSeconds: 0 });
  });

  it("toCertificationRequest 는 입력값을 서버 요청 값으로 바꾼다", () => {
    const image = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
    const record = {
      style: 4,
      color: "WHITE" as const,
      x: 50,
      y: 74,
      scale: 1,
      rotation: 0,
    };

    expect(
      toCertificationRequest({
        raceIds: [1, 2],
        distanceKm: "5.20",
        duration: "00:29:48",
        image,
        draft: { template: "PHOTO", colorIndex: 0, record, stickers: [] },
      }),
    ).toEqual({
      raceIds: [1, 2],
      distanceKm: 5.2,
      durationSeconds: 1788,
      card: { template: "PHOTO", colorIndex: null, record, stickers: [] },
      image,
    });
  });

  it.each([
    [2, 3, false, "oneMore"],
    [3, 3, true, "achieved"],
    [1, 3, false, "progress"],
  ] as const)(
    "getWeekProgressKey 는 %i/%i 달성 %s 이면 %s 다",
    (myCertificationCount, requiredCount, weekAchievedByMe, key) => {
      expect(
        getWeekProgressKey({
          myCertificationCount,
          requiredCount,
          weekAchievedByMe,
        }),
      ).toBe(key);
    },
  );

  it("validateCardImage 는 이미지 형식과 10MB 를 검사한다", () => {
    const tenMegabytes = 10 * 1024 * 1024;

    expect(validateCardImage(createFile("image/jpeg", tenMegabytes))).toBe(
      "OK",
    );
    expect(validateCardImage(createFile("image/jpeg", tenMegabytes + 1))).toBe(
      "TOO_LARGE",
    );
    expect(validateCardImage(createFile("application/pdf"))).toBe("NOT_IMAGE");
    expect(validateCardImage(createFile(""))).toBe("NOT_IMAGE");
  });

  it("getCardColorIndex 는 범위 밖의 값을 0번 색으로 바꾼다", () => {
    expect(getCardColorIndex("LIGHTNING", 2)).toBe(2);
    expect(getCardColorIndex("LIGHTNING", 3)).toBe(0);
    expect(getCardColorIndex("BASIC", 2)).toBe(0);
    expect(getCardColorIndex("BASIC", undefined)).toBe(0);
  });
});
