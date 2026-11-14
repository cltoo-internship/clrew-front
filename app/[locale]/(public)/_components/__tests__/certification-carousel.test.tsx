import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import {
  Certification,
  HomeCertificationFeed,
  HomeCertifyButtonState,
  MyChallengeRace,
} from "@/core/challenge/types";

const { home } = vi.hoisted(() => {
  const home: { feed: unknown; isLoading: boolean } = {
    feed: null,
    isLoading: false,
  };
  return { home };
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
vi.mock("@/hooks/agent-query/use-home-certification-feed", () => ({
  useHomeCertificationFeed: () => home,
}));

const certification = (id: number): Certification => ({
  id,
  raceId: id + 10,
  raceName: `대회 ${id}`,
  memberId: id,
  memberName: `러너 ${id}`,
  card: { template: "BASIC", colorIndex: 0, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [],
  reactorCount: 0,
  mine: false,
  createdAt: "2026-10-27T09:00:00",
});

const challengeRace = (raceId: number): MyChallengeRace => ({
  raceId,
  name: `챌린지 대회 ${raceId}`,
  startAt: "2026-11-15T08:00:00",
  currentWeekNumber: 5,
  missionTitle: "미션",
  certifiedTodayByMe: false,
  myCertificationCountInWeek: 2,
  requiredCount: 3,
  weekAchievedByMe: false,
  certifiableToday: true,
});

const renderWithFeed = (
  feed: HomeCertificationFeed | null,
  isLoading = false,
  myChallenge?: {
    races: MyChallengeRace[];
    certifyButtonState: HomeCertifyButtonState;
  },
) => {
  home.feed = feed;
  home.isLoading = isLoading;
  return render(<CertificationCarousel myChallenge={myChallenge} />);
};

describe("CertificationCarousel", () => {
  afterEach(cleanup);

  it("추천 카드(H1 함께 달린 러너들)는 닉네임과 대회명을 보여 주고 대회 정보 나눠요 탭으로 간다", () => {
    renderWithFeed({
      personalized: false,
      certifications: [certification(1), certification(2)],
    });

    expect(screen.getByText("러너 1")).not.toBeNull();
    expect(screen.getByText("대회 2")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: /러너 2/ }).getAttribute("href"),
    ).toBe("/races/12");
  });

  it("내가 달린 대회 카드(H2)는 대회 함께 달려요 탭으로 간다", () => {
    renderWithFeed({
      personalized: true,
      certifications: [certification(2)],
    });

    expect(
      screen.getByRole("link", { name: /러너 2/ }).getAttribute("href"),
    ).toBe("/races/12?tab=run");
  });

  it("개인화 여부로 제목을 고른다", () => {
    renderWithFeed({
      personalized: true,
      certifications: [certification(1)],
    });
    expect(screen.getByText("personalizedTitle")).not.toBeNull();
    cleanup();

    renderWithFeed({
      personalized: false,
      certifications: [certification(1)],
    });
    expect(screen.getByText("recommendedTitle")).not.toBeNull();
  });

  it("카드 수만큼 인디케이터를 그린다", () => {
    const { container } = renderWithFeed({
      personalized: false,
      certifications: [certification(1), certification(2), certification(3)],
    });

    expect(container.querySelectorAll("[data-indicator-dot]").length).toBe(3);
  });

  it("카드가 한 장이면 인디케이터를 숨긴다", () => {
    const { container } = renderWithFeed({
      personalized: false,
      certifications: [certification(1)],
    });

    expect(container.querySelectorAll("[data-indicator-dot]").length).toBe(0);
  });

  it("카드가 없으면 영역을 숨긴다", () => {
    const { container } = renderWithFeed({
      personalized: false,
      certifications: [],
    });

    expect(container.firstChild).toBeNull();
  });

  it("참여 챌린지가 있으면 내 챌린지 카드를 첫 카드로 보여 준다 (H2)", () => {
    const { container } = renderWithFeed(
      { personalized: true, certifications: [certification(1)] },
      false,
      { races: [challengeRace(7)], certifyButtonState: "CERTIFIABLE" },
    );

    expect(screen.getByText("personalizedTitle")).not.toBeNull();
    expect(screen.getByText("caption")).not.toBeNull();
    expect(screen.getByText("2/3")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: /챌린지 대회 7/ }).getAttribute("href"),
    ).toBe("/my/challenges/7");
    expect(
      screen.getByRole("link", { name: "certify" }).getAttribute("href"),
    ).toBe("/certify");
    expect(container.querySelectorAll("[data-indicator-dot]").length).toBe(2);
  });

  it("인증카드가 없어도 내 챌린지 카드는 보여 준다", () => {
    renderWithFeed({ personalized: true, certifications: [] }, false, {
      races: [challengeRace(7)],
      certifyButtonState: "CERTIFIABLE",
    });

    expect(screen.getByText("caption")).not.toBeNull();
  });

  it("챌린지는 2개까지 보여 주고 3개 이상이면 더보기로 함께 달려요 탭을 연다", () => {
    renderWithFeed({ personalized: true, certifications: [] }, false, {
      races: [challengeRace(1), challengeRace(2), challengeRace(3)],
      certifyButtonState: "NOT_CERTIFIABLE",
    });

    expect(screen.queryByText("챌린지 대회 3")).toBeNull();
    expect(
      screen.getByRole("link", { name: "more" }).getAttribute("href"),
    ).toBe("/community?tab=run");
    expect(
      (screen.getByRole("button", { name: "certify" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
