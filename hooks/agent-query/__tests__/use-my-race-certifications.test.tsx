import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MyRaceCertifications } from "@/core/challenge/types";
import { useMyRaceCertifications } from "@/hooks/agent-query/use-my-race-certifications";
import { ApiRequestError } from "@/util/error-utils";

const { getMyRaceCertifications, handleApiErrorToast } = vi.hoisted(() => ({
  getMyRaceCertifications: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getMyRaceCertifications },
}));
vi.mock("@/util/error-utils", async importOriginal => ({
  ...(await importOriginal<typeof import("@/util/error-utils")>()),
  handleApiErrorToast,
}));

const RECORD: MyRaceCertifications = {
  raceId: 7,
  name: "서울마라톤",
  startAt: "2026-11-15T09:00:00",
  firstWeekNumber: 4,
  currentWeekNumber: 6,
  certificationCount: 4,
  totalDistanceKm: 20.8,
  achievedWeekNumbers: [5],
  weeks: [
    {
      weekNumber: 6,
      missionTitle: "대회 당일 장비로 달려보기",
      myCertificationCount: 1,
      requiredCount: 3,
      weekAchievedByMe: false,
      certifications: [],
    },
  ],
};

const notFound = new ApiRequestError({
  message: "없음",
  status: 404,
  statusText: "Not Found",
  errorMessage: "없음",
});

describe("useMyRaceCertifications", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("확인 전에는 부르지 않는다", () => {
    renderHook(() => useMyRaceCertifications(7, false));

    expect(getMyRaceCertifications).not.toHaveBeenCalled();
  });

  it("응답 필드를 그대로 쓴다", async () => {
    getMyRaceCertifications.mockResolvedValue({ data: RECORD });

    const { result } = renderHook(() => useMyRaceCertifications(7, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(getMyRaceCertifications).toHaveBeenCalledWith(7);
    expect(result.current.record?.firstWeekNumber).toBe(4);
    expect(result.current.record?.achievedWeekNumbers).toEqual([5]);
    expect(result.current.record?.weeks[0].weekNumber).toBe(6);
  });

  it("내 인증이 없으면(404) 토스트 없이 없는 상태가 된다", async () => {
    getMyRaceCertifications.mockRejectedValue(notFound);

    const { result } = renderHook(() => useMyRaceCertifications(7, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.record).toBeNull();
    expect(handleApiErrorToast).not.toHaveBeenCalled();
  });

  it("다른 오류는 토스트로 알린다", async () => {
    const error = new Error("network");
    getMyRaceCertifications.mockRejectedValue(error);

    const { result } = renderHook(() => useMyRaceCertifications(7, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
  });
});
