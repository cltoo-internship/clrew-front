import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import MyPage from "@/app/[locale]/(public)/my/page";
import { MyCertifiedRace } from "@/core/challenge/types";

const { certified, bookmarked } = vi.hoisted(() => ({
  certified: {
    totalCertificationCount: 0,
    races: [] as MyCertifiedRace[],
  },
  bookmarked: {
    races: [] as { raceId: number; name: string; startAt: string }[],
  },
}));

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
vi.mock("@/components/layout/tab-bar", () => ({ TabBar: () => null }));
vi.mock("@/components/challenge/card/certification-card", () => ({
  CertificationCard: () => <div />,
}));
vi.mock("@/hooks/use-require-login-page", () => ({
  useRequireLoginPage: () => ({ isReady: true }),
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({
    myProfile: { id: 1, name: "하늘", interestKeywords: [] },
    signOut: vi.fn(),
  }),
}));
vi.mock("@/hooks/agent-query/use-my-bookmarked-races", () => ({
  useMyBookmarkedRaces: () => ({ ...bookmarked, isLoading: false }),
}));
vi.mock("@/hooks/agent-query/use-my-certified-races", () => ({
  useMyCertifiedRaces: () => ({ ...certified, isLoading: false }),
}));
vi.mock("@/hooks/agent-query/use-my-community-activity", () => ({
  useMyCommunityActivity: () => ({
    activity: { postCount: 37, commentedPostCount: 4 },
  }),
}));

const certification = (id: number) => ({
  id,
  weekNumber: 5,
  raceId: 1,
  raceName: "가민 런 코리아",
  card: {} as MyCertifiedRace["latestWeek"]["certifications"][number]["card"],
  runDate: "2026-10-24",
  distanceKm: 5.2,
  durationSeconds: 1788,
  reactions: [],
});

const race = (
  raceId: number,
  name: string,
  certificationIds: number[],
): MyCertifiedRace => ({
  raceId,
  name,
  startAt: "2026-11-01T08:00:00",
  myCertificationCount: certificationIds.length,
  latestRunDate: "2026-10-24",
  latestWeek: {
    weekNumber: 5,
    missionTitle: "미션",
    myCertificationCount: certificationIds.length,
    requiredCount: 3,
    weekAchievedByMe: certificationIds.length >= 3,
    certifications: certificationIds.map(certification),
  },
});

afterEach(() => {
  cleanup();
  certified.totalCertificationCount = 0;
  certified.races = [];
  bookmarked.races = [];
});

describe("M1 마이", () => {
  it("요약은 관심 이벤트 · 작성한 게시물 · 댓글 단 게시물로, 각각 H3 관심 · M1-1 탭으로 연결된다", () => {
    bookmarked.races = [
      { raceId: 1, name: "끝난 대회", startAt: "2020-01-01T08:00:00" },
      { raceId: 2, name: "다가오는 대회", startAt: "2099-11-15T08:00:00" },
    ];
    render(<MyPage />);

    const hrefOf = (label: string) =>
      screen.getByText(label).closest("a")?.getAttribute("href");
    expect(hrefOf("bookmarkedCount")).toBe("/races/search?filter=BOOKMARKED");
    expect(hrefOf("myPosts")).toBe("/my/community?tab=posts");
    expect(hrefOf("myCommentedPosts")).toBe("/my/community?tab=comments");
    expect(
      within(screen.getByText("bookmarkedCount").closest("a")!).getByText(
        'items:{"count":1}',
      ),
    ).not.toBeNull();
    expect(screen.getByText('items:{"count":37}')).not.toBeNull();
  });

  it("인증한 대회마다 최근 주차 진행도와 인증카드를 보여준다", () => {
    certified.totalCertificationCount = 4;
    certified.races = [
      race(1, "가민 런 코리아", [3, 2, 1]),
      race(2, "JTBC", [4]),
    ];
    render(<MyPage />);

    expect(
      screen.getByRole("heading", { name: "challengeTitle 4" }),
    ).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "가민 런 코리아" }).getAttribute("href"),
    ).toBe("/my/challenges/1");
    expect(
      screen.getByText('weekAchieved:{"count":3,"goal":3}'),
    ).not.toBeNull();
    expect(
      screen.getByText('weekProgress:{"count":1,"goal":3}'),
    ).not.toBeNull();
    expect(
      screen
        .getAllByRole("link")
        .filter(
          link => link.getAttribute("href")?.startsWith("/my/certifications/"),
        ),
    ).toHaveLength(4);
  });

  it("인증이 없고 참여 중인 대회도 없으면 [참여할 대회 찾기] 로 홈에 보낸다", () => {
    render(<MyPage />);

    expect(screen.getByText("emptyChallengeTitle")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "findRace" }).getAttribute("href"),
    ).toBe("/");
  });

  it("인증은 없지만 참여 중인 대회가 있으면 [첫 러닝 인증하기] 로 러닝 인증에 보낸다", () => {
    bookmarked.races = [
      { raceId: 2, name: "다가오는 대회", startAt: "2099-11-15T08:00:00" },
    ];
    render(<MyPage />);

    expect(
      screen
        .getByRole("link", { name: "certifyFirstRun" })
        .getAttribute("href"),
    ).toBe("/certify");
  });

  it("로그아웃 버튼을 둔다", () => {
    render(<MyPage />);

    expect(screen.getByRole("button", { name: "logout" })).not.toBeNull();
  });
});
