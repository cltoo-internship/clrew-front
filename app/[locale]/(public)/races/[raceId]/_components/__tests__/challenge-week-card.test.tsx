import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChallengeWeekCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-week-card";
import { ChallengeSummary, ChallengeWeek } from "@/core/challenge/types";

vi.mock("next-intl", () => ({
  useTranslations: () => {
    const t = (key: string, values?: Record<string, unknown>) =>
      values ? `${key}:${JSON.stringify(values)}` : key;
    return Object.assign(t, { rich: t });
  },
}));

const createWeek = (overrides: Partial<ChallengeWeek> = {}): ChallengeWeek => ({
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
  myCertificationCount: 2,
  certifiedTodayByMe: false,
  weekAchievedByMe: false,
  certifiableToday: true,
  ...overrides,
});

const PREVIOUS_WEEK = {
  weekNumber: 5,
  missionTitle: "평소보다 긴 거리 도전하기",
  missionDescription: "평소보다 1km 더 달려봐요",
  certifiedCount: 52,
  startDate: "2026-10-19",
  endDate: "2026-10-25",
};

const createChallenge = (
  overrides: Partial<ChallengeSummary> = {},
): ChallengeSummary => ({
  raceId: 7,
  startDate: "2026-09-21",
  endDate: "2026-11-15",
  certificationClosedAt: "2026-11-15T23:59:00",
  finalCertifiedCount: 110,
  currentWeek: createWeek(),
  ...overrides,
});

const renderCard = (challenge: ChallengeSummary, isLoggedIn = true) =>
  render(<ChallengeWeekCard challenge={challenge} isLoggedIn={isLoggedIn} />);

describe("ChallengeWeekCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 27, 12));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("미션 카드는 requiredCount 개 번개 중 내 인증 수만큼 칠한다", () => {
    const { container } = renderCard(createChallenge());

    expect(screen.getByText("대회 당일 장비로 달려보기")).not.toBeNull();
    expect(container.querySelectorAll("svg").length).toBe(3);
    expect(container.querySelectorAll("svg.text-brand-500").length).toBe(2);
  });

  it("남은 횟수가 1번이면 한 번만 더, 그 외에는 남은 횟수를 독려한다", () => {
    renderCard(createChallenge());
    expect(screen.getByText("cheerOneMore")).not.toBeNull();
    cleanup();

    renderCard(
      createChallenge({
        currentWeek: createWeek({ myCertificationCount: 1 }),
      }),
    );
    expect(screen.getByText('cheerRemaining:{"remaining":2}')).not.toBeNull();
  });

  it("비로그인이면 내 인증 현황 없이 미션과 전체 인원만 보여 준다", () => {
    const { container } = renderCard(createChallenge(), false);

    expect(screen.getByText("대회 당일 장비로 달려보기")).not.toBeNull();
    expect(container.querySelectorAll("svg").length).toBe(0);
    expect(screen.queryByText("cheerOneMore")).toBeNull();
    expect(
      screen.getByText('weekStats:{"todayCount":47,"achievedCount":50}'),
    ).not.toBeNull();
  });

  it("이번 주를 달성하면 달성 카드를 보여 준다", () => {
    const { container } = renderCard(
      createChallenge({
        currentWeek: createWeek({
          myCertificationCount: 3,
          weekAchievedByMe: true,
          certifiableToday: false,
        }),
      }),
    );

    expect(screen.getByText("achievedTitle")).not.toBeNull();
    expect(screen.queryByText("cheerOneMore")).toBeNull();
    expect(container.querySelectorAll("svg.text-gray-950").length).toBe(3);
  });

  it("지난 주차가 있으면 이번 주 카드 다음 장으로 보여 준다", () => {
    const { container } = renderCard(
      createChallenge({ previousWeek: PREVIOUS_WEEK }),
    );

    const titles = Array.from(container.querySelectorAll("h3")).map(
      title => title.textContent,
    );
    expect(titles).toEqual([
      "대회 당일 장비로 달려보기",
      "평소보다 긴 거리 도전하기",
    ]);
  });

  it("지난 주차가 없으면 이번 주 카드만 보여 준다", () => {
    const { container } = renderCard(createChallenge());

    expect(container.querySelectorAll("section").length).toBe(1);
  });

  it("마감되면 지난 주차 없이 종료 카드만 보여 준다", () => {
    const { container } = renderCard(
      createChallenge({
        certificationClosedAt: "2026-10-27T11:59:00",
        previousWeek: PREVIOUS_WEEK,
      }),
    );

    expect(screen.getByText("closedTitle")).not.toBeNull();
    expect(screen.getByText('peopleCount:{"count":110}')).not.toBeNull();
    expect(container.querySelectorAll("section").length).toBe(1);
  });

  it("시작 전이면 시작일 안내 카드를 보여 준다", () => {
    renderCard(
      createChallenge({ startDate: "2026-10-28", currentWeek: undefined }),
    );

    expect(
      screen.getByText('beforeStartTitle:{"date":"10.28(수)"}'),
    ).not.toBeNull();
  });
});
