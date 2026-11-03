import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RaceDetail } from "@/core/race/types";
import { useMyRaceBookmark } from "@/hooks/agent-query/use-my-race-bookmark";

const {
  getMyBookmarkedRaces,
  bookmarkRace,
  unbookmarkRace,
  handleApiErrorToast,
  profile,
} = vi.hoisted(() => ({
  getMyBookmarkedRaces: vi.fn(),
  bookmarkRace: vi.fn(),
  unbookmarkRace: vi.fn(),
  handleApiErrorToast: vi.fn(),
  profile: { isLoggedIn: true },
}));

vi.mock("@/lib/agent/wrapper/race/race-agent", () => ({
  RaceAgent: {
    getMyBookmarkedRaces,
    bookmarkRace,
    unbookmarkRace,
  },
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

const race = { id: 1, bookmarkedMemberCount: 10 } as RaceDetail;

describe("useMyRaceBookmark", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    profile.isLoggedIn = true;
    getMyBookmarkedRaces.mockResolvedValue({ statusFlag: true, data: [] });
  });

  it("내 관심 이벤트 목록에 있으면 등록 상태로 시작한다", async () => {
    getMyBookmarkedRaces.mockResolvedValue({
      statusFlag: true,
      data: [{ raceId: 1 }],
    });
    const { result } = renderHook(() => useMyRaceBookmark(race));

    await waitFor(() => expect(result.current.isRaceBookmarkedByMe).toBe(true));
  });

  it("비로그인이면 목록을 조회하지 않는다", () => {
    profile.isLoggedIn = false;
    const { result } = renderHook(() => useMyRaceBookmark(race));

    expect(getMyBookmarkedRaces).not.toHaveBeenCalled();
    expect(result.current.isRaceBookmarkedByMe).toBe(false);
  });

  it("등록 후 다시 누르면 해제하고 관심 러너 수를 맞춘다", async () => {
    bookmarkRace.mockResolvedValue({ statusFlag: true });
    unbookmarkRace.mockResolvedValue({ statusFlag: true });
    const { result } = renderHook(() => useMyRaceBookmark(race));
    await waitFor(() => expect(getMyBookmarkedRaces).toHaveBeenCalled());
    await act(async () => {});

    await act(() => result.current.toggleMyRaceBookmark());
    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(result.current.bookmarkedMemberCount).toBe(11);

    await act(() => result.current.toggleMyRaceBookmark());
    expect(unbookmarkRace).toHaveBeenCalledWith(1);
    expect(result.current.isRaceBookmarkedByMe).toBe(false);
    expect(result.current.bookmarkedMemberCount).toBe(10);
  });

  it("실패하면 상태를 바꾸지 않고 토스트로 알린다", async () => {
    const error = {
      errorCode: "E404",
      errorMessage: "대회를 찾을 수 없습니다.",
    };
    bookmarkRace.mockResolvedValue({ statusFlag: false, error });
    const { result } = renderHook(() => useMyRaceBookmark(race));
    await waitFor(() => expect(getMyBookmarkedRaces).toHaveBeenCalled());
    await act(async () => {});

    await act(() => result.current.toggleMyRaceBookmark());

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.isRaceBookmarkedByMe).toBe(false);
    expect(result.current.bookmarkedMemberCount).toBe(10);
  });
});
