import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMyCertifiedRaces } from "@/hooks/agent-query/use-my-certified-races";

const { getMyCertifiedRaces, handleApiErrorToast } = vi.hoisted(() => ({
  getMyCertifiedRaces: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getMyCertifiedRaces },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

describe("useMyCertifiedRaces", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("준비되기 전에는 부르지 않고 빈 값이다", () => {
    const { result } = renderHook(() => useMyCertifiedRaces(false));

    expect(getMyCertifiedRaces).not.toHaveBeenCalled();
    expect(result.current.races).toEqual([]);
    expect(result.current.totalCertificationCount).toBe(0);
  });

  it("전체 인증 수와 대회 목록을 받는다", async () => {
    const races = [
      {
        raceId: 7,
        name: "서울마라톤",
        startAt: "2026-11-15T09:00:00",
        myCertificationCount: 4,
      },
    ];
    getMyCertifiedRaces.mockResolvedValue({
      data: { totalCertificationCount: 37, races },
    });

    const { result } = renderHook(() => useMyCertifiedRaces(true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.totalCertificationCount).toBe(37);
    expect(result.current.races).toEqual(races);
  });

  it("실패하면 토스트로 알린다", async () => {
    const error = new Error("network");
    getMyCertifiedRaces.mockRejectedValue(error);

    const { result } = renderHook(() => useMyCertifiedRaces(true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
  });
});
