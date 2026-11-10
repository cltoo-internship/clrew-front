import { Fragment, ReactNode } from "react";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChallengeWeekCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-week-card";
import { ChallengeSummary, ChallengeWeek } from "@/core/challenge/types";

// 문구는 key 와 값으로 그리고, rich 의 태그 함수는 태그 이름을 넘겨 그려서 누를 수 있게 한다
vi.mock("next-intl", () => ({
  useTranslations: () => {
    const t = (key: string, values: Record<string, unknown> = {}) => {
      const plain = Object.fromEntries(
        Object.entries(values).filter(
          ([, value]) => typeof value !== "function",
        ),
      );
      return Object.keys(plain).length > 0
        ? `${key}:${JSON.stringify(plain)}`
        : key;
    };
    const rich = (key: string, values: Record<string, unknown> = {}) => (
      <>
        {t(key, values)}
        {Object.entries(values).map(([name, value]) =>
          typeof value === "function" ? (
            <Fragment key={name}>
              {(value as (chunks: ReactNode) => ReactNode)(name)}
            </Fragment>
          ) : null,
        )}
      </>
    );
    return Object.assign(t, { rich });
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

const ACHIEVED_WEEK: Partial<ChallengeWeek> = {
  myCertificationCount: 3,
  weekAchievedByMe: true,
  certifiableToday: false,
};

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

const renderCard = (
  challenge: ChallengeSummary,
  isLoggedIn = true,
  onLogin = vi.fn(),
) =>
  render(
    <ChallengeWeekCard
      challenge={challenge}
      isLoggedIn={isLoggedIn}
      onLogin={onLogin}
    />,
  );

const countBolts = (container: HTMLElement, className: string) =>
  container.querySelectorAll(`svg.${className}`).length;

describe("ChallengeWeekCard", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 9, 27, 12));
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("이번 주 카드에 주차 칩, 미션 제목, 미션 설명을 그린다", () => {
    renderCard(createChallenge());

    expect(screen.getByText('weekLabel:{"week":6}')).not.toBeNull();
    expect(screen.getByText("대회 당일 장비로 달려보기")).not.toBeNull();
    expect(
      screen.getByText("대회 날 신을 신발과 옷으로 달려봐요"),
    ).not.toBeNull();
  });

  it("번개는 requiredCount 개 중 내 인증 수만큼 칠하고 n/3 을 그린다", () => {
    const { container } = renderCard(createChallenge());

    expect(container.querySelectorAll("svg").length).toBe(3);
    expect(countBolts(container, "text-brand-500")).toBe(2);
    expect(
      screen.getByText('weekProgress:{"count":2,"required":3}'),
    ).not.toBeNull();
  });

  it.each([
    [0, "cheerNotStarted"],
    [1, 'cheerRemaining:{"remaining":2}'],
    [2, "cheerOneMore"],
  ])("이번 주 %i회 인증이면 %s 로 독려한다", (myCertificationCount, cheer) => {
    renderCard(
      createChallenge({ currentWeek: createWeek({ myCertificationCount }) }),
    );

    expect(screen.getByText(cheer)).not.toBeNull();
  });

  it("비로그인이면 빈 번개와 로그인 안내를 그리고 로그인을 누르면 onLogin 을 부른다", () => {
    const onLogin = vi.fn();
    const { container } = renderCard(createChallenge(), false, onLogin);

    expect(container.querySelectorAll("svg").length).toBe(3);
    expect(countBolts(container, "text-brand-500")).toBe(0);
    expect(screen.queryByText(/weekProgress/)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "login" }));

    expect(onLogin).toHaveBeenCalledOnce();
  });

  it("이번 주 성공 타일에 성공 인원, 오늘 인증한 회원 아바타, 오늘 N명 을 그린다", () => {
    const { container } = renderCard(
      createChallenge({
        currentWeek: createWeek({
          todayCertifiedMembers: [
            { memberId: 1, memberName: "수진" },
            { memberId: 2, memberName: "도윤" },
          ],
        }),
      }),
    );

    expect(screen.getByText('peopleCount:{"count":50}')).not.toBeNull();
    expect(container.textContent).toContain("수");
    expect(container.textContent).toContain("도");
    // 아바타는 4명까지라 인원 수는 todayCertifiedCount 로 그린다
    expect(screen.getByText('todayCertified:{"count":47}')).not.toBeNull();
  });

  it("이번 주를 달성하면 성공 카드와 다음 주차 문구를 그린다", () => {
    const { container } = renderCard(
      createChallenge({ currentWeek: createWeek(ACHIEVED_WEEK) }),
    );

    expect(screen.getByText("achievedTitle")).not.toBeNull();
    expect(screen.getByText("achievedDescription")).not.toBeNull();
    expect(countBolts(container, "text-brand-500")).toBe(3);
    expect(
      screen.getByText('weekProgress:{"count":3,"required":3}'),
    ).not.toBeNull();
    expect(screen.getByText('achievedNext:{"week":7}')).not.toBeNull();
    expect(screen.queryByText("cheerOneMore")).toBeNull();
    expect(screen.queryByText(/todayCertified/)).toBeNull();
  });

  it("8주차를 달성하면 9주차 문구 대신 다음 챌린지 문구를 그린다", () => {
    renderCard(
      createChallenge({
        currentWeek: createWeek({
          ...ACHIEVED_WEEK,
          weekNumber: 8,
          requiredCount: 1,
          myCertificationCount: 1,
        }),
      }),
    );

    expect(screen.getByText("achievedLastWeek")).not.toBeNull();
    expect(screen.queryByText(/achievedNext/)).toBeNull();
  });

  it("지난 주차가 있으면 [지난 주, 이번 주] 순서로 그리고 인디케이터는 2/2 다", () => {
    const { container } = renderCard(
      createChallenge({ previousWeek: PREVIOUS_WEEK }),
    );

    const titles = Array.from(container.querySelectorAll("h3")).map(
      title => title.textContent,
    );
    expect(titles).toEqual([
      "평소보다 긴 거리 도전하기",
      "대회 당일 장비로 달려보기",
    ]);

    const dots = Array.from(
      container.querySelectorAll<HTMLElement>("[data-indicator-dot]"),
    ).map(dot => dot.dataset.active);
    expect(dots).toEqual(["false", "true"]);
  });

  it("지난 주차 카드에 기간, 미션 설명, 최종 인증 인원, 마감 안내를 그린다", () => {
    renderCard(createChallenge({ previousWeek: PREVIOUS_WEEK }));

    expect(screen.getByText("previousLabel")).not.toBeNull();
    expect(screen.getByText("10.19~10.25")).not.toBeNull();
    expect(screen.getByText("평소보다 1km 더 달려봐요")).not.toBeNull();
    expect(screen.getByText('peopleCount:{"count":52}')).not.toBeNull();
    expect(
      screen.getByText(
        'previousNotice:{"date":"10.25(일)","time":"23:59","week":5}',
      ),
    ).not.toBeNull();
  });

  it("지난 주차가 없으면 인디케이터 없이 이번 주 카드만 그린다", () => {
    const { container } = renderCard(createChallenge());

    expect(container.querySelectorAll("section").length).toBe(1);
    expect(container.querySelector("[data-indicator-dot]")).toBeNull();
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

  it("종료 카드에 8주 챌린지 칩, 챌린지 기간, 최종 인증 인원, 마감 안내를 그린다", () => {
    renderCard(
      createChallenge({ certificationClosedAt: "2026-10-27T11:59:00" }),
    );

    expect(screen.getByText('closedLabel:{"count":8}')).not.toBeNull();
    expect(screen.getByText("9.21~11.15")).not.toBeNull();
    expect(screen.getByText("closedDescription")).not.toBeNull();
    expect(screen.getByText("closedCount")).not.toBeNull();
    expect(
      screen.getByText('closedNotice:{"date":"10.27(화)","time":"11:59"}'),
    ).not.toBeNull();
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
