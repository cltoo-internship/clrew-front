import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CertificationCarousel } from "@/app/[locale]/(public)/_components/certification-carousel";
import {
  Certification,
  HomeCertificationFeed,
  HomeCertifyButtonState,
} from "@/core/challenge/types";

const { home } = vi.hoisted(() => {
  const home: { feed: unknown; isLoading: boolean } = {
    feed: null,
    isLoading: false,
  };
  return { home };
});

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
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

const renderWithFeed = (
  feed: HomeCertificationFeed | null,
  isLoading = false,
  firstCertifyState?: HomeCertifyButtonState,
) => {
  home.feed = feed;
  home.isLoading = isLoading;
  return render(
    <CertificationCarousel firstCertifyState={firstCertifyState} />,
  );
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

  it("참여 챌린지가 있는데 카드가 없으면 첫 인증을 유도한다", () => {
    renderWithFeed(
      { personalized: true, certifications: [] },
      false,
      "CERTIFIABLE",
    );

    expect(screen.getByText("emptyTitle")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: /emptyCertify/ }).getAttribute("href"),
    ).toBe("/certify");
  });

  it("오늘 이미 인증했으면 인증 버튼 대신 기다리는 안내를 보여 준다", () => {
    renderWithFeed(
      { personalized: true, certifications: [] },
      false,
      "CERTIFIED_TODAY",
    );

    expect(screen.getByText("emptyCertifiedToday")).not.toBeNull();
    expect(screen.queryByRole("link", { name: /emptyCertify/ })).toBeNull();
  });
});
