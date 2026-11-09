import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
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
});
