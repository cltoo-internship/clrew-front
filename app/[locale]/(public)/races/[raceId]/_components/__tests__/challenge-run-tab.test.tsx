import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
import { ChallengeSummary } from "@/core/challenge/types";
import { RaceDetail } from "@/core/race/types";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({ isLoggedIn: false }),
}));
vi.mock("@/hooks/agent-query/use-certifications", () => ({
  useCertifications: () => ({
    certifications: [],
    isLoading: false,
    hasMore: false,
    loadMore: vi.fn(),
    toggleReaction: vi.fn(),
  }),
}));

const race = { id: 7 } as RaceDetail;

// 마감 시각이 지난 대회. 지난 시각이라 오늘 날짜와 상관없이 종료 상태다
const CLOSED_CHALLENGE: ChallengeSummary = {
  raceId: 7,
  startDate: "2025-08-19",
  endDate: "2025-10-25",
  certificationClosedAt: "2025-10-25T23:59:00",
  finalCertifiedCount: 52,
};

describe("ChallengeRunTab", () => {
  afterEach(cleanup);

  it("전체보기 아이콘은 누를 때마다 전체보기와 최신순을 오간다", () => {
    render(
      <ChallengeRunTab race={race} challenge={null} requireLogin={vi.fn()} />,
    );
    const toggle = screen.getByRole("button", { name: "feedAllView" });

    expect(toggle.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
  });

  it("인증이 마감된 대회(E7)는 피드 보기 토글을 그리지 않는다", () => {
    render(
      <ChallengeRunTab
        race={race}
        challenge={CLOSED_CHALLENGE}
        requireLogin={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: "feedAllView" })).toBeNull();
  });
});
