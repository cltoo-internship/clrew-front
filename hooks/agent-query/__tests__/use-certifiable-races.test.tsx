import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCertifiableRaces } from "@/hooks/agent-query/use-certifiable-races";

const { getCertifiableRaces, handleApiErrorToast } = vi.hoisted(() => ({
  getCertifiableRaces: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getCertifiableRaces },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const WEEKS = [{ weekNumber: 6, missionTitle: "미션", races: [] }];

describe("useCertifiableRaces", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("preset 대회를 넘겨 주차 목록을 받는다", async () => {
    getCertifiableRaces.mockResolvedValue({ data: WEEKS });

    const { result } = renderHook(() => useCertifiableRaces(7, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(getCertifiableRaces).toHaveBeenCalledWith({ includeRaceId: 7 });
    expect(result.current.weeks).toEqual(WEEKS);
  });

  it("준비되기 전에는 부르지 않는다", () => {
    renderHook(() => useCertifiableRaces(null, false));

    expect(getCertifiableRaces).not.toHaveBeenCalled();
  });

  it("실패하면 토스트를 띄우고 빈 목록을 유지한다", async () => {
    const error = new Error("network");
    getCertifiableRaces.mockRejectedValue(error);

    const { result } = renderHook(() => useCertifiableRaces(null, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.weeks).toEqual([]);
  });
});
