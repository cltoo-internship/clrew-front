import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import MyPage from "@/app/[locale]/(public)/my/page";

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
vi.mock("@/hooks/use-require-login-page", () => ({
  useRequireLoginPage: () => ({ isReady: true }),
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({
    myProfile: { id: 1, name: "하늘", interestKeywords: [] },
  }),
}));
// 관심 이벤트 3개 중 2개(1, 2번)는 러닝 인증으로 자동 등록된 챌린지 대회다
vi.mock("@/hooks/agent-query/use-my-bookmarked-races", () => ({
  useMyBookmarkedRaces: () => ({
    races: [
      { raceId: 1, name: "JTBC 서울마라톤", startAt: "2026-11-01T08:00:00" },
      { raceId: 2, name: "MBN 서울마라톤", startAt: "2026-11-15T08:00:00" },
      { raceId: 3, name: "서울신문 고프리런", startAt: "2026-11-21T08:00:00" },
    ],
    isLoading: false,
  }),
}));
vi.mock("@/hooks/agent-query/use-my-certified-races", () => ({
  useMyCertifiedRaces: () => ({
    totalCertificationCount: 5,
    races: [
      {
        raceId: 1,
        name: "JTBC 서울마라톤",
        startAt: "2026-11-01T08:00:00",
        myCertificationCount: 3,
      },
      {
        raceId: 2,
        name: "MBN 서울마라톤",
        startAt: "2026-11-15T08:00:00",
        myCertificationCount: 2,
      },
    ],
    isLoading: false,
  }),
}));
vi.mock("@/hooks/agent-query/use-my-community-activity", () => ({
  useMyCommunityActivity: () => ({
    activity: { postCount: 0, commentedPostCount: 0 },
  }),
}));

// 요약 카드는 <div><dd>값</dd><dt>이름</dt></div> 라 이름으로 칸을 찾아 값을 읽는다
const getStatValue = (label: string) =>
  within(screen.getByText(label).parentElement as HTMLElement).getByRole(
    "definition",
  ).textContent;

describe("M1 마이", () => {
  afterEach(cleanup);

  it("요약 카드의 관심 이벤트 수는 챌린지 대회를 뺀 [관심 이벤트] 섹션 수와 같다", () => {
    render(<MyPage />);

    expect(getStatValue("bookmarkedCount")).toBe('items:{"count":1}');
    expect(
      screen.getByRole("heading", { name: "bookmarkedTitle 1" }),
    ).not.toBeNull();
    expect(getStatValue("challengeRaceCount")).toBe('items:{"count":2}');
  });
});
