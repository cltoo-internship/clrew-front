import { Fragment, ReactNode } from "react";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CommunityPage from "@/app/[locale]/(public)/community/page";
import { BookmarkedRaceChallenge, ChallengeWeek } from "@/core/challenge/types";
import { BookmarkedRaceCommunityPosts } from "@/core/community/types";

const {
  profile,
  searchParams,
  useBookmarkedRaceChallenges,
  useBookmarkedRaceCommunityPosts,
} = vi.hoisted(() => ({
  profile: { isLoaded: true, isLoggedIn: true },
  searchParams: { value: new URLSearchParams() },
  useBookmarkedRaceChallenges: vi.fn(),
  useBookmarkedRaceCommunityPosts: vi.fn(),
}));

// 문구는 key 와 값으로 그리고, rich 의 태그 함수는 태그 이름을 넘겨 그린다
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
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/community",
  useSearchParams: () => searchParams.value,
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/hooks/agent-query/use-bookmarked-race-challenges", () => ({
  useBookmarkedRaceChallenges,
}));
vi.mock("@/hooks/agent-query/use-bookmarked-race-community-posts", () => ({
  useBookmarkedRaceCommunityPosts,
}));

const createWeek = (overrides: Partial<ChallengeWeek> = {}): ChallengeWeek => ({
  weekNumber: 6,
  missionTitle: "대회 당일 장비로 달려보기",
  missionDescription: "대회 날 신을 신발과 옷으로 달려봐요",
  startDate: "2026-11-09",
  endDate: "2026-11-15",
  requiredCount: 3,
  todayCertifiedCount: 47,
  todayCertifiedMembers: [{ memberId: 1, memberName: "수진" }],
  weekAchievedCount: 50,
  goalCount: 55,
  myCertificationCount: 2,
  certifiedTodayByMe: false,
  weekAchievedByMe: false,
  certifiableToday: true,
  ...overrides,
});

const POST_GROUP: BookmarkedRaceCommunityPosts = {
  raceId: 7,
  name: "서울마라톤",
  startAt: "2026-12-20T09:00:00",
  communityId: 3,
  communityPosts: [
    {
      communityPostId: 11,
      communityId: 3,
      title: "물품 보관 어디서 해요?",
      commentCount: 12,
    },
  ],
};

const createChallengeGroup = (
  week: Partial<ChallengeWeek> = {},
): BookmarkedRaceChallenge => ({
  raceId: 7,
  name: "서울마라톤",
  startAt: "2026-12-20T09:00:00",
  currentWeek: createWeek(week),
});

const setLists = ({
  posts = [POST_GROUP],
  challenges = [createChallengeGroup()],
}: {
  posts?: BookmarkedRaceCommunityPosts[] | null;
  challenges?: BookmarkedRaceChallenge[] | null;
} = {}) => {
  useBookmarkedRaceCommunityPosts.mockReturnValue({
    bookmarkedRaceCommunityPosts: posts,
    isLoading: false,
  });
  useBookmarkedRaceChallenges.mockReturnValue({
    bookmarkedRaceChallenges: challenges,
    isLoading: false,
  });
};

const renderPage = (tab?: "run") => {
  searchParams.value = new URLSearchParams(tab ? { tab } : {});
  return render(<CommunityPage />);
};

const linkHrefs = () =>
  screen.getAllByRole("link").map(link => link.getAttribute("href"));

describe("CommunityPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    profile.isLoggedIn = true;
    setLists();
  });

  afterEach(cleanup);

  it("비로그인이면 E5-3 빈 상태이고 관심 이벤트 API 를 부르지 않는다", () => {
    profile.isLoggedIn = false;
    setLists({ posts: null, challenges: null });

    renderPage();

    expect(screen.getByText("guestTitle")).not.toBeNull();
    expect(screen.getByRole("link", { name: "login" })).not.toBeNull();
    expect(useBookmarkedRaceCommunityPosts).toHaveBeenCalledWith(false);
    expect(useBookmarkedRaceChallenges).toHaveBeenCalledWith(false);
  });

  it("관심 이벤트가 없으면 E5-4 빈 상태다", () => {
    setLists({ posts: [], challenges: [] });

    renderPage();

    expect(screen.getByText("emptyTitle")).not.toBeNull();
    expect(
      screen.getByRole("link", { name: "browseEvents" }).getAttribute("href"),
    ).toBe("/");
  });

  it("정보 나눠요는 대회별 최신 글을 그리고 더보기와 글이 상세로 이어진다", () => {
    renderPage();

    expect(screen.getByText("물품 보관 어디서 해요?")).not.toBeNull();
    expect(screen.getByText('commentCount:{"count":12}')).not.toBeNull();
    // 더보기로 들어간 이벤트 상세는 하단 탭 [커뮤니티] 를 활성으로 둔다
    expect(linkHrefs()).toEqual(
      expect.arrayContaining(["/races/7?from=community", "/races/7/posts/11"]),
    );
  });

  it("글이 없는 대회는 아직 글이 없어요 를 그린다", () => {
    setLists({ posts: [{ ...POST_GROUP, communityPosts: [] }] });

    renderPage();

    expect(screen.getByText("noPosts")).not.toBeNull();
  });

  it("함께 달려요는 주차·내 인증·미션과 오늘 N명(todayCertifiedCount)을 그린다", () => {
    renderPage("run");

    expect(
      screen.getByText('weekSummary:{"week":6,"count":2,"required":3}'),
    ).not.toBeNull();
    expect(screen.getByText("대회 당일 장비로 달려보기")).not.toBeNull();
    // 아바타는 4명까지라 인원 수는 todayCertifiedCount 로 그린다
    expect(screen.getByText('todayCertified:{"count":47}')).not.toBeNull();
    expect(linkHrefs()).toContain("/races/7?tab=run&from=community");
  });

  it("인증할 수 있으면 인증하기로 이 대회 인증에 들어간다", () => {
    renderPage("run");

    expect(
      screen
        .getByRole("link", { name: "certifyButton.CERTIFIABLE" })
        .getAttribute("href"),
    ).toBe("/certify?raceId=7");
  });

  it("오늘 인증했으면 오늘 인증 완료 비활성 버튼이다", () => {
    setLists({
      challenges: [
        createChallengeGroup({
          certifiedTodayByMe: true,
          certifiableToday: false,
        }),
      ],
    });

    renderPage("run");

    const button = screen.getByRole("button", {
      name: "certifyButton.CERTIFIED_TODAY",
    }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  it("관심 이벤트는 있지만 진행 중인 챌린지가 없으면 그 안내를 그린다", () => {
    setLists({ challenges: [] });

    renderPage("run");

    expect(screen.getByText("noChallengeTitle")).not.toBeNull();
    expect(screen.queryByText("emptyTitle")).toBeNull();
  });
});
