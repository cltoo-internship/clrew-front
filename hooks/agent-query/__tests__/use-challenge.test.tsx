import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useChallenge } from "@/hooks/agent-query/use-challenge";

const { getChallenge, handleApiErrorToast, profile } = vi.hoisted(() => {
  const profile: { sessionKey: string | null } = { sessionKey: null };
  return { getChallenge: vi.fn(), handleApiErrorToast: vi.fn(), profile };
});

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getChallenge },
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const CHALLENGE = { raceId: 7, finalCertifiedCount: 110 };

describe("useChallenge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    profile.sessionKey = null;
    getChallenge.mockResolvedValue({ data: CHALLENGE });
  });

  it("로그인 확인 전에는 부르지 않는다", () => {
    renderHook(() => useChallenge(7));

    expect(getChallenge).not.toHaveBeenCalled();
  });

  it("비로그인도 실제 API 로 챌린지를 받는다", async () => {
    profile.sessionKey = "member-guest";

    const { result } = renderHook(() => useChallenge(7));

    await waitFor(() => expect(result.current.challenge).toEqual(CHALLENGE));
    expect(getChallenge).toHaveBeenCalledWith(7);
  });

  it("enabled 가 false 면 부르지 않고, true 로 바뀌면 그때 받는다", async () => {
    profile.sessionKey = "member-guest";
    const { rerender } = renderHook(({ enabled }) => useChallenge(7, enabled), {
      initialProps: { enabled: false },
    });

    expect(getChallenge).not.toHaveBeenCalled();

    rerender({ enabled: true });

    await waitFor(() => expect(getChallenge).toHaveBeenCalledTimes(1));
  });

  it("로그인 회원이 바뀌면 내 값을 다시 받는다", async () => {
    profile.sessionKey = "member-guest";
    const { rerender } = renderHook(() => useChallenge(7));
    await waitFor(() => expect(getChallenge).toHaveBeenCalledTimes(1));

    profile.sessionKey = "member-1";
    rerender();

    await waitFor(() => expect(getChallenge).toHaveBeenCalledTimes(2));
  });

  it("요청이 실패하면 토스트로 알린다", async () => {
    const error = new Error("network");
    profile.sessionKey = "member-guest";
    getChallenge.mockRejectedValue(error);

    renderHook(() => useChallenge(7));

    await waitFor(() =>
      expect(handleApiErrorToast).toHaveBeenCalledWith(error),
    );
  });
});
