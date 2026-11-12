import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MyRacesCard } from "@/app/[locale]/(public)/_components/my-races-card";
import { HomeCertifyButtonState } from "@/core/challenge/types";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";

const { myRaces } = vi.hoisted(() => {
  const myRaces: {
    challengeRaces: {
      raceId: number;
      name: string;
      startAt: string;
      missionTitle?: string;
    }[];
    bookmarkedRaces: never[];
    bookmarkedChallenges: {
      raceId: number;
      name: string;
      startAt: string;
      currentWeek: { weekNumber: number };
    }[];
    isLoading: boolean;
    certifyButtonState: string;
    todayCertificationId?: number;
  } = {
    challengeRaces: [],
    bookmarkedRaces: [],
    bookmarkedChallenges: [],
    isLoading: false,
    certifyButtonState: "CERTIFIABLE",
  };
  return { myRaces };
});

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/hooks/use-race-formatter", () => ({
  useRaceFormatter: () => ({ formatDday: () => "D-5" }),
}));

const renderWithState = (
  state: HomeCertifyButtonState,
  todayCertificationId?: number,
) => {
  myRaces.certifyButtonState = state;
  myRaces.todayCertificationId = todayCertificationId;
  return render(
    <MyRacesCard
      memberName="하늘"
      myRaces={myRaces as unknown as ReturnType<typeof useMyRaces>}
    />,
  );
};

describe("MyRacesCard", () => {
  beforeEach(() => {
    myRaces.bookmarkedChallenges = [];
    myRaces.challengeRaces = [
      {
        raceId: 7,
        name: "JTBC 서울마라톤",
        startAt: "2026-11-15T09:00:00",
        missionTitle: "대회 당일 장비로 달려보기",
      },
    ];
  });

  afterEach(cleanup);

  it("참여 행에 D-day, 대회명, 이번 주 미션을 보여 준다", () => {
    renderWithState("CERTIFIABLE");

    expect(screen.getByText("D-5")).not.toBeNull();
    expect(screen.getByText("JTBC 서울마라톤")).not.toBeNull();
    expect(screen.getByText("대회 당일 장비로 달려보기")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: /JTBC/ }).getAttribute("href"),
    ).toBe("/races/7?tab=run");
  });

  it("미션이 없으면 미션 자리를 비운다", () => {
    myRaces.challengeRaces = [
      { raceId: 7, name: "JTBC 서울마라톤", startAt: "2026-11-15T09:00:00" },
    ];

    renderWithState("CERTIFIABLE");

    expect(screen.getByText("JTBC 서울마라톤")).not.toBeNull();
    expect(screen.queryByText("대회 당일 장비로 달려보기")).toBeNull();
  });

  it("인증할 수 있으면 대회를 고르지 않은 인증 화면으로 간다", () => {
    renderWithState("CERTIFIABLE");

    expect(
      screen
        .getByRole("link", { name: "certifyButton.CERTIFIABLE" })
        .getAttribute("href"),
    ).toBe("/certify");
  });

  it("관심 이벤트 챌린지가 있으면 두 번째 장에 주차와 구경하기 링크를 보여 준다", () => {
    myRaces.bookmarkedChallenges = [
      {
        raceId: 9,
        name: "호놀룰루 런투어",
        startAt: "2026-12-13T09:00:00",
        currentWeek: { weekNumber: 1 },
      },
    ];

    const { container } = renderWithState("CERTIFIABLE");

    expect(screen.getByText('week:{"week":1}')).not.toBeNull();
    expect(
      screen
        .getByRole("link", { name: "browseChallenge" })
        .getAttribute("href"),
    ).toBe("/races/9?tab=run");
    expect(container.querySelectorAll("[data-indicator-dot]").length).toBe(2);
  });

  it("참여 챌린지만 있으면 인디케이터를 숨긴다", () => {
    const { container } = renderWithState("CERTIFIABLE");

    expect(container.querySelectorAll("[data-indicator-dot]").length).toBe(0);
  });

  it("오늘 인증했으면 [오늘 인증 완료] 를 눌러 내 인증카드 상세로 간다", () => {
    renderWithState("CERTIFIED_TODAY", 31);

    expect(
      screen
        .getByRole("link", { name: "certifyButton.CERTIFIED_TODAY" })
        .getAttribute("href"),
    ).toBe("/my/certifications/31");
  });

  // CERTIFIED_TODAY 인데 인증 id 가 없는 건 백엔드가 todayCertificationId 를 주기 전 응답이다
  it.each<HomeCertifyButtonState>(["CERTIFIED_TODAY", "NOT_CERTIFIABLE"])(
    "인증카드 id 없이 %s 면 비활성 버튼이다",
    state => {
      renderWithState(state);

      expect(
        screen
          .getByRole<HTMLButtonElement>("button", {
            name: `certifyButton.${state}`,
          })
          .hasAttribute("disabled"),
      ).toBe(true);
      expect(screen.queryByRole("link", { name: /certifyButton/ })).toBeNull();
    },
  );
});
