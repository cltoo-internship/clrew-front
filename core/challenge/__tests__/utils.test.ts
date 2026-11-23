import { describe, expect, it } from "vitest";

import { CheerEmojiTypes } from "@/core/challenge/enums";
import {
  CertifiableRace,
  CertifiableWeek,
  Certification,
  CertificationCardDraft,
  CertificationReaction,
  ChallengeSummary,
  ChallengeWeek,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import {
  applyReactionToggle,
  findInitialWeek,
  formatDurationClock,
  getCardColorIndex,
  getCardFigures,
  getCertifyButtonState,
  getChallengePhase,
  getCurrentWeekCertifyState,
  getDistanceSizeStep,
  getSelectableRaceIds,
  getTopReactions,
  getTotalReactionCount,
  isCertificationClosed,
  joinDistanceWheelValues,
  joinDurationWheelValues,
  getWeekCheerKey,
  parseDuration,
  splitDistanceWheelValues,
  splitDurationWheelValues,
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
  certificationClosedAt: "2026-11-15T23:59:00",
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

const createChallengeWeek = (
  overrides: Partial<ChallengeWeek> = {},
): ChallengeWeek => ({
  weekNumber: 6,
  missionTitle: "대회 당일 장비로 달려보기",
  missionDescription: "대회 날 신을 신발과 옷으로 달려봐요",
  startDate: "2026-10-26",
  endDate: "2026-11-01",
  requiredCount: 3,
  todayCertifiedCount: 47,
  todayCertifiedMembers: [],
  weekAchievedCount: 50,
  goalCount: 55,
  myCertificationCount: 0,
  certifiedTodayByMe: false,
  weekAchievedByMe: false,
  certifiableToday: true,
  ...overrides,
});

const createChallenge = (
  overrides: Partial<ChallengeSummary> = {},
): ChallengeSummary => ({
  raceId: 7,
  startDate: "2026-09-21",
  endDate: "2026-11-15",
  certificationClosedAt: "2026-11-15T23:59:00",
  finalCertifiedCount: 110,
  currentWeek: createChallengeWeek(),
  ...overrides,
});

// 2026.10.27 정오 (기기 시간대 기준)
const NOW = new Date(2026, 9, 27, 12);

describe("challenge utils", () => {
  it("joinDurationWheelValues 는 고르지 않은 칸을 0 으로 채워 시:분:초로 만든다", () => {
    expect(joinDurationWheelValues([null, null, null])).toBe("");
    expect(joinDurationWheelValues([null, 28, null])).toBe("00:28:00");
    expect(joinDurationWheelValues([0, 28, 48])).toBe("00:28:48");
    expect(joinDurationWheelValues([1, 8, 40])).toBe("01:08:40");
  });

  it("splitDurationWheelValues 는 시:분:초를 휠 값으로 되돌린다", () => {
    expect(splitDurationWheelValues("")).toEqual([null, null, null]);
    expect(splitDurationWheelValues("00:28:48")).toEqual([0, 28, 48]);
  });

  it("joinDistanceWheelValues 는 정수와 소수 둘째 자리를 붙인다", () => {
    expect(joinDistanceWheelValues([null, null])).toBe("");
    expect(joinDistanceWheelValues([5, null])).toBe("5.00");
    expect(joinDistanceWheelValues([null, 50])).toBe("0.50");
    expect(joinDistanceWheelValues([5, 5])).toBe("5.05");
    expect(joinDistanceWheelValues([42, 19])).toBe("42.19");
  });

  it("splitDistanceWheelValues 는 거리를 휠 값으로 되돌린다", () => {
    expect(splitDistanceWheelValues("")).toEqual([null, null]);
    expect(splitDistanceWheelValues("5.20")).toEqual([5, 20]);
    expect(splitDistanceWheelValues("5.05")).toEqual([5, 5]);
    expect(splitDistanceWheelValues("5.2")).toEqual([5, 20]);
    expect(splitDistanceWheelValues("10")).toEqual([10, 0]);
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
    const draft = createDraft({ template: "CHARACTER_COLOR", colorIndex: 2 });

    expect(toCertificationPayload(draft, createFile("image/png"))).toEqual({
      card: {
        template: "CHARACTER_COLOR",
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
    [0, 3, "notStarted"],
    [1, 3, "remaining"],
    [2, 3, "oneMore"],
    [0, 1, "notStarted"],
  ] as const)(
    "getWeekCheerKey 는 %i/%i 이면 %s 다",
    (myCertificationCount, requiredCount, key) => {
      expect(getWeekCheerKey({ myCertificationCount, requiredCount })).toBe(
        key,
      );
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
    expect(getCardColorIndex("CHARACTER_COLOR", 6)).toBe(6);
    expect(getCardColorIndex("CHARACTER_COLOR", 7)).toBe(0);
    expect(getCardColorIndex("BASIC", 2)).toBe(0);
    expect(getCardColorIndex("BASIC", undefined)).toBe(0);
  });
});

describe("getChallengePhase", () => {
  it("startDate 가 내일이면 currentWeek 가 없어도 시작 전이고 마감이 아니다", () => {
    const challenge = createChallenge({
      startDate: "2026-10-28",
      currentWeek: undefined,
    });

    expect(getChallengePhase(challenge, NOW)).toBe("BEFORE_START");
    expect(getCertifyButtonState(challenge, NOW)).toBe("BEFORE_START");
  });

  it("시작일 자정이 지나면 바로 진행 중이다", () => {
    const justAfterMidnight = new Date(2026, 9, 28, 0, 30);

    expect(
      getChallengePhase(
        createChallenge({ startDate: "2026-10-28" }),
        justAfterMidnight,
      ),
    ).toBe("IN_PROGRESS");
  });

  it("마감 시각이 지나면 currentWeek 가 있어도 마감이다", () => {
    const challenge = createChallenge({
      certificationClosedAt: "2026-10-27T11:59:00",
    });

    expect(getChallengePhase(challenge, NOW)).toBe("CLOSED");
  });

  it("마감 시각까지는 진행 중이다", () => {
    const challenge = createChallenge({
      certificationClosedAt: "2026-10-27T12:00:00",
    });

    expect(getChallengePhase(challenge, NOW)).toBe("IN_PROGRESS");
  });
});

describe("getCertifyButtonState", () => {
  it("마감이 달성보다 우선한다", () => {
    const challenge = createChallenge({
      certificationClosedAt: "2026-10-27T11:59:00",
      currentWeek: createChallengeWeek({ weekAchievedByMe: true }),
    });

    expect(getCertifyButtonState(challenge, NOW)).toBe("CLOSED");
  });

  it("달성하고 오늘도 인증했으면 달성이다", () => {
    const challenge = createChallenge({
      currentWeek: createChallengeWeek({
        weekAchievedByMe: true,
        certifiedTodayByMe: true,
        certifiableToday: false,
      }),
    });

    expect(getCertifyButtonState(challenge, NOW)).toBe("WEEK_ACHIEVED");
  });

  it("오늘 인증만 했으면 오늘 인증 완료다", () => {
    const challenge = createChallenge({
      currentWeek: createChallengeWeek({
        certifiedTodayByMe: true,
        certifiableToday: false,
      }),
    });

    expect(getCertifyButtonState(challenge, NOW)).toBe("CERTIFIED_TODAY");
  });

  it("인증할 수 있으면 활성이다", () => {
    expect(getCertifyButtonState(createChallenge(), NOW)).toBe("CERTIFIABLE");
  });

  it("모두 false 이고 certifiableToday 도 false 면 인증할 수 없다", () => {
    const challenge = createChallenge({
      currentWeek: createChallengeWeek({ certifiableToday: false }),
    });

    expect(getCertifyButtonState(challenge, NOW)).toBe("NOT_CERTIFIABLE");
  });
});

describe("getCurrentWeekCertifyState", () => {
  it.each([
    [
      {
        weekAchievedByMe: true,
        certifiedTodayByMe: true,
        certifiableToday: false,
      },
      "WEEK_ACHIEVED",
    ],
    [{ certifiedTodayByMe: true, certifiableToday: false }, "CERTIFIED_TODAY"],
    [{ certifiableToday: true }, "CERTIFIABLE"],
    [{ certifiableToday: false }, "NOT_CERTIFIABLE"],
  ] as const)(
    "성공 > 오늘 인증 > 인증 가능 > 인증 불가 순으로 고른다 (%o → %s)",
    (overrides, state) => {
      expect(getCurrentWeekCertifyState(createChallengeWeek(overrides))).toBe(
        state,
      );
    },
  );
});

describe("CheerEmojiTypes", () => {
  it("시안 툴팁 순서를 따른다", () => {
    expect(Object.keys(CheerEmojiTypes)).toEqual([
      "THUMBS_UP",
      "HEART",
      "FIRE",
      "CLAP",
      "MUSCLE",
      "PARTY",
      "HEART_EYES",
      "RAISED_HANDS",
      "RUNNER",
      "SPORTS_MEDAL",
    ]);
  });
});

describe("applyReactionToggle", () => {
  const createCertification = (
    overrides: Partial<Certification> = {},
  ): Certification => ({
    id: 1,
    raceId: 7,
    raceName: "서울마라톤",
    memberId: 2,
    memberName: "도윤",
    card: { template: "BASIC", colorIndex: 0, stickers: [] },
    runDate: "2026-10-27",
    distanceKm: 5.2,
    durationSeconds: 1788,
    reactions: [],
    reactorCount: 0,
    mine: false,
    createdAt: "2026-10-27T09:00:00",
    ...overrides,
  });

  it("첫 응원이면 인원은 1이고 최초 응원자는 나다", () => {
    const result = applyReactionToggle(createCertification(), "FIRE", "수진");

    expect(result.reactions).toEqual([
      { emoji: "FIRE", count: 1, reactedByMe: true },
    ]);
    expect(result.reactorCount).toBe(1);
    expect(result.firstReactorName).toBe("수진");
  });

  it("남이 이미 응원했으면 인원만 늘고 최초 응원자는 그대로다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [{ emoji: "FIRE", count: 2, reactedByMe: false }],
        reactorCount: 2,
        firstReactorName: "하늘",
      }),
      "FIRE",
      "수진",
    );

    expect(result.reactions).toEqual([
      { emoji: "FIRE", count: 3, reactedByMe: true },
    ]);
    expect(result.reactorCount).toBe(3);
    expect(result.firstReactorName).toBe("하늘");
  });

  it("이미 응원한 회원의 다른 이모지는 인원이 그대로다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [{ emoji: "FIRE", count: 1, reactedByMe: true }],
        reactorCount: 1,
        firstReactorName: "수진",
      }),
      "CLAP",
      "수진",
    );

    expect(result.reactions).toEqual([
      { emoji: "FIRE", count: 1, reactedByMe: true },
      { emoji: "CLAP", count: 1, reactedByMe: true },
    ]);
    expect(result.reactorCount).toBe(1);
  });

  it("이모지 2개 중 하나를 취소하면 인원은 그대로고 count 0 인 이모지는 뺀다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [
          { emoji: "FIRE", count: 1, reactedByMe: true },
          { emoji: "CLAP", count: 1, reactedByMe: true },
        ],
        reactorCount: 1,
        firstReactorName: "수진",
      }),
      "FIRE",
      "수진",
    );

    expect(result.reactions).toEqual([
      { emoji: "CLAP", count: 1, reactedByMe: true },
    ]);
    expect(result.reactorCount).toBe(1);
    expect(result.firstReactorName).toBe("수진");
  });

  it("마지막 응원을 취소해 0명이 되면 이름도 지운다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [{ emoji: "FIRE", count: 1, reactedByMe: true }],
        reactorCount: 1,
        firstReactorName: "수진",
      }),
      "FIRE",
      "수진",
    );

    expect(result.reactions).toEqual([]);
    expect(result.reactorCount).toBe(0);
    expect(result.firstReactorName).toBeUndefined();
  });

  it("최초 응원자인 내가 빠지고 다른 응원자가 남으면 알 수 없는 이름을 비운다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [{ emoji: "FIRE", count: 2, reactedByMe: true }],
        reactorCount: 2,
        firstReactorName: "수진",
      }),
      "FIRE",
      "수진",
    );

    expect(result.reactions).toEqual([
      { emoji: "FIRE", count: 1, reactedByMe: false },
    ]);
    expect(result.reactorCount).toBe(1);
    expect(result.firstReactorName).toBeUndefined();
  });

  it("다른 사람이 최초 응원자면 내가 취소해도 이름이 남는다", () => {
    const result = applyReactionToggle(
      createCertification({
        reactions: [{ emoji: "FIRE", count: 2, reactedByMe: true }],
        reactorCount: 2,
        firstReactorName: "하늘",
      }),
      "FIRE",
      "수진",
    );

    expect(result.reactorCount).toBe(1);
    expect(result.firstReactorName).toBe("하늘");
  });
});

describe("getTopReactions", () => {
  const reactions: CertificationReaction[] = [
    { emoji: "CLAP", count: 4, reactedByMe: false },
    { emoji: "FIRE", count: 12, reactedByMe: true },
    { emoji: "MUSCLE", count: 7, reactedByMe: false },
  ];

  it("많은 순으로 limit 개를 고르고 원본을 바꾸지 않는다", () => {
    expect(getTopReactions(reactions, 2).map(({ emoji }) => emoji)).toEqual([
      "FIRE",
      "MUSCLE",
    ]);
    expect(reactions[0].emoji).toBe("CLAP");
  });

  it("같은 수면 응답 순서를 유지한다", () => {
    expect(
      getTopReactions(
        [
          { emoji: "HEART", count: 1, reactedByMe: false },
          { emoji: "PARTY", count: 1, reactedByMe: false },
        ],
        1,
      ).map(({ emoji }) => emoji),
    ).toEqual(["HEART"]);
  });

  it("응원이 없으면 빈 배열이다", () => {
    expect(getTopReactions([], 2)).toEqual([]);
  });
});

describe("getTotalReactionCount", () => {
  it("이모지별 수를 모두 더한다", () => {
    expect(
      getTotalReactionCount([
        { emoji: "FIRE", count: 12, reactedByMe: true },
        { emoji: "CLAP", count: 9, reactedByMe: false },
      ]),
    ).toBe(21);
  });

  it("응원이 없으면 0 이다", () => {
    expect(getTotalReactionCount([])).toBe(0);
  });
});
