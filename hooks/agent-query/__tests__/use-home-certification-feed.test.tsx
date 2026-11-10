import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";

const { getHomeFeed, handleApiErrorToast, profile, preference } = vi.hoisted(
  () => {
    const profile: { sessionKey: string | null } = { sessionKey: null };
    const preference = {
      isReady: true,
      interestKeywords: ["DISTANCE_10K"],
      runningPace: undefined,
    };
    return {
      getHomeFeed: vi.fn(),
      handleApiErrorToast: vi.fn(),
      profile,
      preference,
    };
  },
);

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getHomeFeed },
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/hooks/use-interest-preference", () => ({
  useInterestPreference: () => preference,
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const FEED = { personalized: true, certifications: [] };

describe("useHomeCertificationFeed", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    profile.sessionKey = null;
    getHomeFeed.mockResolvedValue({ data: FEED });
  });

  it("로그인 확인 전에는 부르지 않는다", () => {
    renderHook(() => useHomeCertificationFeed());

    expect(getHomeFeed).not.toHaveBeenCalled();
  });

  it("비로그인도 실제 API 로 받는다", async () => {
    profile.sessionKey = "member-guest";

    const { result } = renderHook(() => useHomeCertificationFeed());

    await waitFor(() => expect(result.current.feed).toEqual(FEED));
    expect(getHomeFeed).toHaveBeenCalledWith({
      interestKeywords: ["DISTANCE_10K"],
      runningPace: undefined,
    });
    expect(result.current.isLoading).toBe(false);
  });

  it("회원이 바뀌면 다시 받는다", async () => {
    profile.sessionKey = "member-guest";
    const { rerender } = renderHook(() => useHomeCertificationFeed());
    await waitFor(() => expect(getHomeFeed).toHaveBeenCalledTimes(1));

    profile.sessionKey = "member-1";
    rerender();

    await waitFor(() => expect(getHomeFeed).toHaveBeenCalledTimes(2));
  });
});
