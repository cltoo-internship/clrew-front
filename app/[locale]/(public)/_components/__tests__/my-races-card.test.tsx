import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MyRacesCard } from "@/app/[locale]/(public)/_components/my-races-card";
import { HomeCertifyButtonState } from "@/core/challenge/types";

const { myRaces } = vi.hoisted(() => {
  const myRaces: {
    challengeRaces: {
      raceId: number;
      name: string;
      startAt: string;
      missionTitle?: string;
    }[];
    bookmarkedRaces: never[];
    isLoading: boolean;
    certifyButtonState: string;
  } = {
    challengeRaces: [],
    bookmarkedRaces: [],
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
vi.mock("@/hooks/agent-query/use-my-races", () => ({
  useMyRaces: () => myRaces,
}));
vi.mock("@/hooks/use-race-formatter", () => ({
  useRaceFormatter: () => ({ formatDday: () => "D-5" }),
}));

const renderWithState = (state: HomeCertifyButtonState) => {
  myRaces.certifyButtonState = state;
  return render(<MyRacesCard memberName="하늘" />);
};

describe("MyRacesCard", () => {
  beforeEach(() => {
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

  it.each<HomeCertifyButtonState>(["CERTIFIED_TODAY", "NOT_CERTIFIABLE"])(
    "%s 는 비활성 버튼이다",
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
