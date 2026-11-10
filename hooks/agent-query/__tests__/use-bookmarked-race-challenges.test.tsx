import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useBookmarkedRaceChallenges } from "@/hooks/agent-query/use-bookmarked-race-challenges";

const { getBookmarkedRaceChallenges, handleApiErrorToast } = vi.hoisted(() => ({
  getBookmarkedRaceChallenges: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getBookmarkedRaceChallenges },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const CHALLENGES = [
  { raceId: 7, name: "대회 7", startAt: "2026-12-20T09:00:00" },
];

describe("useBookmarkedRaceChallenges", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getBookmarkedRaceChallenges.mockResolvedValue({ data: CHALLENGES });
  });

  it("enabled 가 false 면 API 를 부르지 않는다", () => {
    const { result } = renderHook(() => useBookmarkedRaceChallenges(false));

    expect(getBookmarkedRaceChallenges).not.toHaveBeenCalled();
    expect(result.current.bookmarkedRaceChallenges).toBeNull();
  });

  it("성공하면 목록을 세팅한다", async () => {
    const { result } = renderHook(() => useBookmarkedRaceChallenges(true));

    await waitFor(() =>
      expect(result.current.bookmarkedRaceChallenges).toEqual(CHALLENGES),
    );
    expect(result.current.isLoading).toBe(false);
  });

  it("실패하면 handleApiErrorToast 로 알린다", async () => {
    const error = new Error("network");
    getBookmarkedRaceChallenges.mockRejectedValue(error);

    renderHook(() => useBookmarkedRaceChallenges(true));

    await waitFor(() =>
      expect(handleApiErrorToast).toHaveBeenCalledWith(error),
    );
  });
});
