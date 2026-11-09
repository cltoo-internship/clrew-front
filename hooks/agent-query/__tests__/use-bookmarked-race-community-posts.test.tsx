import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useBookmarkedRaceCommunityPosts } from "@/hooks/agent-query/use-bookmarked-race-community-posts";

const { getBookmarkedRaceCommunityPosts, handleApiErrorToast } = vi.hoisted(
  () => ({
    getBookmarkedRaceCommunityPosts: vi.fn(),
    handleApiErrorToast: vi.fn(),
  }),
);

vi.mock("@/lib/agent/wrapper/community/community-agent", () => ({
  CommunityAgent: { getBookmarkedRaceCommunityPosts },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const POSTS = [
  {
    raceId: 7,
    name: "대회 7",
    startAt: "2026-12-20T09:00:00",
    communityId: 3,
    communityPosts: [],
  },
];

describe("useBookmarkedRaceCommunityPosts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getBookmarkedRaceCommunityPosts.mockResolvedValue({ data: POSTS });
  });

  it("enabled 가 false 면 API 를 부르지 않는다", () => {
    const { result } = renderHook(() => useBookmarkedRaceCommunityPosts(false));

    expect(getBookmarkedRaceCommunityPosts).not.toHaveBeenCalled();
    expect(result.current.bookmarkedRaceCommunityPosts).toBeNull();
  });

  it("성공하면 목록을 세팅한다", async () => {
    const { result } = renderHook(() => useBookmarkedRaceCommunityPosts(true));

    await waitFor(() =>
      expect(result.current.bookmarkedRaceCommunityPosts).toEqual(POSTS),
    );
    expect(result.current.isLoading).toBe(false);
  });

  it("실패하면 handleApiErrorToast 로 알린다", async () => {
    const error = new Error("network");
    getBookmarkedRaceCommunityPosts.mockRejectedValue(error);

    renderHook(() => useBookmarkedRaceCommunityPosts(true));

    await waitFor(() =>
      expect(handleApiErrorToast).toHaveBeenCalledWith(error),
    );
  });
});
