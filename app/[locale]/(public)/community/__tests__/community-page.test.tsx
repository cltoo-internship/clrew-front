import { Fragment, ReactNode } from "react";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CommunityPage from "@/app/[locale]/(public)/community/page";
import { ChallengeWeek, RaceChallengeListItem } from "@/core/challenge/types";

const {
  push,
  profile,
  searchParams,
  useRaceChallenges,
  useCommunityFeed,
  myBookmarks,
  upcoming,
  useUpcomingRaces,
} = vi.hoisted(() => {
  const upcoming = {
    races: [] as { id: number; name: string; startAt: string }[],
  };
  return {
    push: vi.fn(),
    profile: { isLoaded: true, isLoggedIn: true },
    searchParams: { value: new URLSearchParams() },
    useRaceChallenges: vi.fn(),
    useCommunityFeed: vi.fn(),
    myBookmarks: {
      races: [] as { raceId: number; name: string; startAt: string }[],
    },
    upcoming,
    // enabled 가 false 면 부르지 않은 것처럼 빈 목록을 준다
    useUpcomingRaces: vi.fn((_params: unknown, enabled: boolean) => ({
      races: enabled ? upcoming.races : [],
      isLoading: false,
    })),
  };
});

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
  useRouter: () => ({ push, replace: vi.fn() }),
  usePathname: () => "/community",
  useSearchParams: () => searchParams.value,
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/hooks/agent-query/use-race-challenges", () => ({
  useRaceChallenges,
}));

vi.mock("@/hooks/agent-query/use-my-bookmarked-races", () => ({
  useMyBookmarkedRaces: () => ({ races: myBookmarks.races, isLoading: false }),
}));
vi.mock("@/hooks/agent-query/use-upcoming-races", () => ({
  useUpcomingRaces,
}));
vi.mock("@/hooks/use-community-feed", () => ({ useCommunityFeed }));
vi.mock("@/hooks/agent-query/use-certifications", () => ({
  useCertifications: () => ({ certifications: [] }),
}));
vi.mock("@/hooks/use-require-login", () => ({
  useRequireLogin: () => (action?: () => void) => action?.(),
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

const BOOKMARKED_RACE = {
  raceId: 7,
  name: "서울마라톤",
  startAt: "2099-12-20T09:00:00",
};

const createChallengeItem = (
  participating: boolean,
): RaceChallengeListItem => ({
  ...BOOKMARKED_RACE,
  currentWeek: createWeek(),
  participating,
  ended: false,
});

const UPCOMING_RACE = {
  id: 11,
  name: "춘천마라톤",
  startAt: "2099-10-25T09:00:00",
};

const setLoggedIn = (hasBookmark: boolean) => {
  profile.isLoggedIn = true;
  myBookmarks.races = hasBookmark ? [BOOKMARKED_RACE] : [];
  useRaceChallenges.mockReturnValue({
    raceChallenges: hasBookmark ? [createChallengeItem(true)] : [],
  });
};

const renderPage = (tab?: "run") => {
  searchParams.value = new URLSearchParams(tab ? { tab } : {});
  return render(<CommunityPage />);
};

const lastFeedOptions = () => useCommunityFeed.mock.lastCall?.[0];

describe("CommunityPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.clear();
    useCommunityFeed.mockReturnValue({
      posts: [],
      isLoading: false,
      hasMore: false,
      loadMore: vi.fn(),
    });
    setLoggedIn(true);
    upcoming.races = [UPCOMING_RACE];
  });

  afterEach(cleanup);

  it("비로그인은 전체 이벤트로 둘러본다", () => {
    profile.isLoggedIn = false;
    myBookmarks.races = [];
    useRaceChallenges.mockReturnValue({ raceChallenges: [] });

    renderPage();

    expect(lastFeedOptions().scope).toEqual({ kind: "ALL" });
    expect(screen.getByText("scopeAll")).not.toBeNull();
  });

  it("관심 이벤트가 있으면 정보 나눠요 기본 범위가 관심 이벤트다", () => {
    renderPage();

    expect(lastFeedOptions().scope).toEqual({ kind: "BOOKMARKED" });
    expect(screen.getByText("scopeBookmarked")).not.toBeNull();
  });

  it("관심 이벤트가 없으면 정보 나눠요 기본 범위가 전체 이벤트다", () => {
    setLoggedIn(false);

    renderPage();

    expect(lastFeedOptions().scope).toEqual({ kind: "ALL" });
  });

  it("함께 달려요에는 말머리 칩이 없다", () => {
    renderPage("run");

    expect(screen.queryByText("categoryAll")).toBeNull();
  });

  it("말머리 칩을 고르면 그 말머리로 피드를 부른다", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "잡담" }));

    expect(lastFeedOptions().categoryName).toBe("잡담");
  });

  it("이벤트 선택 시트에서 개별 이벤트를 고르면 시트가 닫히고 그 이벤트 글쓰기로 바로 간다", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: /scopeBookmarked/ }));
    fireEvent.click(screen.getByRole("radio", { name: /서울마라톤/ }));

    expect(lastFeedOptions().scope).toEqual({ kind: "RACE", raceId: 7 });
    expect(screen.queryByText("scopeSheetTitle")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "write" }));

    expect(push).toHaveBeenCalledWith("/races/7/posts/new");
    expect(screen.queryByText("writeSheetTitle")).toBeNull();
  });

  it("전체 · 관심 이벤트 범위에서 글쓰기를 누르면 글을 쓸 이벤트를 고르는 시트를 연다", () => {
    renderPage();

    fireEvent.click(screen.getByRole("button", { name: "write" }));
    expect(screen.getByText("writeSheetTitle")).not.toBeNull();
    expect(screen.getByText('bookmarkedSection:{"count":1}')).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /서울마라톤/ }));

    expect(push).toHaveBeenCalledWith("/races/7/posts/new");
    expect(screen.queryByText("writeSheetTitle")).toBeNull();
  });

  it("함께 달려요 챌린지 선택 시트는 참여중인 챌린지 묶음과 개별 목록을 보여 준다", () => {
    renderPage("run");

    fireEvent.click(screen.getByRole("button", { name: /scopeAllChallenges/ }));

    expect(
      screen.getByRole("dialog", { name: "runScopeSheetTitle" }),
    ).not.toBeNull();
    expect(
      screen.getByRole("radio", { name: "scopeParticipating" }),
    ).not.toBeNull();
    expect(screen.getByText('participatingSection:{"count":1}')).not.toBeNull();
    expect(screen.getByRole("radio", { name: /서울마라톤/ })).not.toBeNull();
  });

  it("함께 달려요는 참여 중인 이벤트에 인증 버튼을 보여 준다", () => {
    renderPage("run");

    expect(
      screen.getByText(
        'missionSummary:{"week":6,"mission":"대회 당일 장비로 달려보기","count":2,"required":3}',
      ),
    ).not.toBeNull();
    expect(
      screen
        .getByRole("link", { name: "certifyButton.CERTIFIABLE" })
        .getAttribute("href"),
    ).toBe("/certify?raceId=7");
  });

  it("함께 달려요는 참여하지 않은 이벤트에 내 인증과 인증 버튼을 보여 주지 않는다", () => {
    useRaceChallenges.mockReturnValue({
      raceChallenges: [createChallengeItem(false)],
    });

    renderPage("run");

    expect(
      screen.getByText(
        'missionLabel:{"week":6,"mission":"대회 당일 장비로 달려보기"}',
      ),
    ).not.toBeNull();
    expect(screen.queryByRole("link", { name: /certifyButton/ })).toBeNull();
  });

  it("이벤트 범위는 탭별로 따로 유지한다", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /scopeBookmarked/ }));
    fireEvent.click(screen.getByRole("radio", { name: /서울마라톤/ }));
    cleanup();

    renderPage("run");

    expect(screen.getByText("scopeAllChallenges")).not.toBeNull();
  });

  it("관심 이벤트가 없으면 시트에서 다가오는 대회를 골라 피드를 그 대회로 거른다", () => {
    profile.isLoggedIn = false;
    myBookmarks.races = [];
    useRaceChallenges.mockReturnValue({ raceChallenges: [] });

    renderPage();
    fireEvent.click(screen.getByRole("button", { name: /scopeAll/ }));
    fireEvent.click(screen.getByRole("radio", { name: /춘천마라톤/ }));

    expect(lastFeedOptions().scope).toEqual({ kind: "RACE", raceId: 11 });
    expect(screen.getByRole("button", { name: /춘천마라톤/ })).not.toBeNull();
  });

  it("관심 이벤트가 있으면 다가오는 대회를 부르지 않는다", () => {
    renderPage();

    expect(useUpcomingRaces).toHaveBeenLastCalledWith(expect.anything(), false);
    fireEvent.click(screen.getByRole("button", { name: /scopeBookmarked/ }));
    expect(screen.queryByRole("radio", { name: /춘천마라톤/ })).toBeNull();
  });

  it("참여 중인 챌린지가 없으면 함께 달려요 시트에 이번 주 챌린지가 열린 대회를 보여 준다", () => {
    useRaceChallenges.mockReturnValue({
      raceChallenges: [
        createChallengeItem(false),
        {
          ...createChallengeItem(false),
          raceId: 8,
          name: "끝난 마라톤",
          currentWeek: undefined,
          ended: true,
        },
      ],
    });

    renderPage("run");
    fireEvent.click(screen.getByRole("button", { name: /scopeAllChallenges/ }));

    expect(screen.getByRole("radio", { name: /서울마라톤/ })).not.toBeNull();
    expect(screen.queryByRole("radio", { name: /끝난 마라톤/ })).toBeNull();
  });

  it("세션에 남은 범위가 지금 고를 수 없는 대회면 기본 범위로 돌린다", () => {
    window.sessionStorage.setItem(
      "clrew:community-filters",
      JSON.stringify({ infoScope: { kind: "RACE", raceId: 99 } }),
    );

    renderPage();

    expect(lastFeedOptions().scope).toEqual({ kind: "BOOKMARKED" });
    expect(
      screen.getByRole("button", { name: /scopeBookmarked/ }),
    ).not.toBeNull();
  });
});
