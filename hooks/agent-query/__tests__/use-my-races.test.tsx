import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MyChallengeRace } from "@/core/challenge/types";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";

const {
  getBookmarkedRaceChallenges,
  getMyBookmarkedRaces,
  getMyChallengeRaces,
  handleApiErrorToast,
} = vi.hoisted(() => ({
  getBookmarkedRaceChallenges: vi.fn(),
  getMyBookmarkedRaces: vi.fn(),
  getMyChallengeRaces: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getMyChallengeRaces, getBookmarkedRaceChallenges },
}));
vi.mock("@/lib/agent/wrapper/race/race-agent", () => ({
  RaceAgent: { getMyBookmarkedRaces },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const race = (
  raceId: number,
  overrides: Partial<MyChallengeRace> = {},
): MyChallengeRace => ({
  raceId,
  name: `대회 ${raceId}`,
  startAt: "2026-11-15T09:00:00",
  currentWeekNumber: 6,
  missionTitle: "대회 당일 장비로 달려보기",
  certifiedTodayByMe: false,
  myCertificationCountInWeek: 0,
  requiredCount: 3,
  weekAchievedByMe: false,
  certifiableToday: false,
  ...overrides,
});

const renderLoaded = async (challengeRaces: MyChallengeRace[]) => {
  getMyChallengeRaces.mockResolvedValue({ data: challengeRaces });
  const hook = renderHook(() => useMyRaces());
  await waitFor(() => expect(hook.result.current.isLoading).toBe(false));
  return hook;
};

describe("useMyRaces", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getMyBookmarkedRaces.mockResolvedValue({ data: [] });
    getBookmarkedRaceChallenges.mockResolvedValue({ data: [] });
  });

  it("인증할 수 있는 대회가 하나라도 있으면 CERTIFIABLE 이다", async () => {
    const { result } = await renderLoaded([
      race(1, { certifiedTodayByMe: true }),
      race(2, { certifiableToday: true }),
    ]);

    expect(result.current.certifyButtonState).toBe("CERTIFIABLE");
  });

  it("인증할 대회 없이 오늘 인증한 대회가 있으면 CERTIFIED_TODAY 다", async () => {
    const { result } = await renderLoaded([
      race(1, { certifiedTodayByMe: true }),
      race(2, { certifiedTodayByMe: true }),
    ]);

    expect(result.current.certifyButtonState).toBe("CERTIFIED_TODAY");
  });

  it("오늘 따로 인증한 대회가 여럿이면 목록에서 먼저 오는 대회의 인증카드를 연다", async () => {
    const { result } = await renderLoaded([
      race(1),
      race(2, { certifiedTodayByMe: true, todayCertificationId: 31 }),
      race(3, { certifiedTodayByMe: true, todayCertificationId: 32 }),
    ]);

    expect(result.current.todayCertificationId).toBe(31);
  });

  it("오늘 인증한 대회가 없으면 열 인증카드가 없다", async () => {
    const { result } = await renderLoaded([
      race(1, { certifiableToday: true }),
    ]);

    expect(result.current.todayCertificationId).toBeUndefined();
  });

  it("주간 달성이거나 대회 당일 전이면 NOT_CERTIFIABLE 이다", async () => {
    const { result } = await renderLoaded([
      race(1, { weekAchievedByMe: true }),
      race(2),
    ]);

    expect(result.current.certifyButtonState).toBe("NOT_CERTIFIABLE");
  });

  it("참여 대회가 없으면 NOT_CERTIFIABLE 이다", async () => {
    const { result } = await renderLoaded([]);

    expect(result.current.certifyButtonState).toBe("NOT_CERTIFIABLE");
  });

  it("참여 중인 대회는 관심 이벤트에서 뺀다", async () => {
    getMyBookmarkedRaces.mockResolvedValue({
      data: [
        { raceId: 1, name: "대회 1", startAt: "2026-11-15T09:00:00" },
        { raceId: 3, name: "대회 3", startAt: "2026-12-15T09:00:00" },
      ],
    });

    const { result } = await renderLoaded([race(1)]);

    expect(result.current.challengeRaces.map(({ raceId }) => raceId)).toEqual([
      1,
    ]);
    expect(result.current.bookmarkedRaces.map(({ raceId }) => raceId)).toEqual([
      3,
    ]);
  });

  it("관심 이벤트 챌린지는 참여 중인 대회를 빼고 3개까지만 담는다", async () => {
    const bookmarked = (raceId: number) => ({
      raceId,
      name: `대회 ${raceId}`,
      startAt: "2026-12-15T09:00:00",
      currentWeek: { weekNumber: 1 },
    });
    getBookmarkedRaceChallenges.mockResolvedValue({
      data: [1, 2, 3, 4, 5].map(bookmarked),
    });

    const { result } = await renderLoaded([race(1)]);

    expect(
      result.current.bookmarkedChallenges.map(({ raceId }) => raceId),
    ).toEqual([2, 3, 4]);
  });

  it("enabled 가 false 면 부르지 않는다", () => {
    renderHook(() => useMyRaces(false));

    expect(getMyChallengeRaces).not.toHaveBeenCalled();
    expect(getBookmarkedRaceChallenges).not.toHaveBeenCalled();
  });

  it("요청이 실패하면 토스트로 알린다", async () => {
    const error = new Error("network");
    getMyChallengeRaces.mockRejectedValue(error);

    const { result } = renderHook(() => useMyRaces());

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
  });
});
