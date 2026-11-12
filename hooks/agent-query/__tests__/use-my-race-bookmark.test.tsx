import { act, renderHook } from "@testing-library/react";
import { toast } from "sonner";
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

const createRace = (overrides: Partial<RaceDetail> = {}) =>
  ({
    id: 1,
    bookmarkedMemberCount: 10,
    bookmarkedByMe: false,
    ...overrides,
  }) as RaceDetail;

const renderBookmark = (race = createRace()) =>
  renderHook(({ race }) => useMyRaceBookmark(race), {
    initialProps: { race },
  });

// 응답을 테스트가 정한 시점에 돌려주는 요청
const deferred = () => {
  let resolve: (value: { statusFlag: boolean }) => void = () => {};
  const promise = new Promise<{ statusFlag: boolean }>(done => {
    resolve = done;
  });
  return { promise, resolve };
};

describe("useMyRaceBookmark", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    profile.isLoggedIn = true;
  });

  it("상세 응답의 bookmarkedByMe 로 바로 시작하고 내 관심 이벤트 목록을 부르지 않는다", () => {
    const { result } = renderBookmark(createRace({ bookmarkedByMe: true }));

    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(getMyBookmarkedRaces).not.toHaveBeenCalled();
  });

  it("비로그인이면 등록 상태로 보이지 않는다", () => {
    profile.isLoggedIn = false;

    const { result } = renderBookmark(createRace({ bookmarkedByMe: true }));

    expect(result.current.isRaceBookmarkedByMe).toBe(false);
  });

  it("응답을 기다리지 않고 누르는 즉시 등록 상태와 관심 러너 수를 바꾼다", async () => {
    const request = deferred();
    bookmarkRace.mockReturnValueOnce(request.promise);
    const { result } = renderBookmark();

    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current.toggleMyRaceBookmark();
    });

    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(result.current.bookmarkedMemberCount).toBe(11);
    expect(toast).not.toHaveBeenCalled();

    await act(async () => {
      request.resolve({ statusFlag: true });
      await pending;
    });

    expect(toast).toHaveBeenCalledWith("raceBookmarked");
    expect(result.current.bookmarkedMemberCount).toBe(11);
  });

  it("등록 후 다시 누르면 해제하고 관심 러너 수를 맞춘다", async () => {
    bookmarkRace.mockResolvedValue({ statusFlag: true });
    unbookmarkRace.mockResolvedValue({ statusFlag: true });
    const { result } = renderBookmark();

    await act(() => result.current.toggleMyRaceBookmark());
    expect(bookmarkRace).toHaveBeenCalledWith(1);
    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(result.current.bookmarkedMemberCount).toBe(11);

    await act(() => result.current.toggleMyRaceBookmark());
    expect(unbookmarkRace).toHaveBeenCalledWith(1);
    expect(result.current.isRaceBookmarkedByMe).toBe(false);
    expect(result.current.bookmarkedMemberCount).toBe(10);
  });

  it("응답 전에 또 누르면 무시한다", async () => {
    const request = deferred();
    bookmarkRace.mockReturnValueOnce(request.promise);
    const { result } = renderBookmark();

    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current.toggleMyRaceBookmark();
    });
    await act(() => result.current.toggleMyRaceBookmark());

    expect(bookmarkRace).toHaveBeenCalledTimes(1);
    expect(unbookmarkRace).not.toHaveBeenCalled();
    expect(result.current.bookmarkedMemberCount).toBe(11);

    await act(async () => {
      request.resolve({ statusFlag: true });
      await pending;
    });
  });

  it("서버가 거절하면 되돌리고 에러를 알린다", async () => {
    const error = {
      errorCode: "E404",
      errorMessage: "대회를 찾을 수 없습니다.",
    };
    bookmarkRace.mockResolvedValue({ statusFlag: false, error });
    const { result } = renderBookmark();

    await act(() => result.current.toggleMyRaceBookmark());

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(toast).not.toHaveBeenCalled();
    expect(result.current.isRaceBookmarkedByMe).toBe(false);
    expect(result.current.bookmarkedMemberCount).toBe(10);
  });

  it("요청이 실패하면 되돌리고 다시 누를 수 있다", async () => {
    const error = new Error("network");
    unbookmarkRace.mockRejectedValueOnce(error);
    const { result } = renderBookmark(createRace({ bookmarkedByMe: true }));

    await act(() => result.current.toggleMyRaceBookmark());

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(result.current.bookmarkedMemberCount).toBe(10);

    unbookmarkRace.mockResolvedValueOnce({ statusFlag: true });
    await act(() => result.current.toggleMyRaceBookmark());

    expect(result.current.isRaceBookmarkedByMe).toBe(false);
    expect(result.current.bookmarkedMemberCount).toBe(9);
  });

  it("상세를 다시 받아 값이 바뀌면 서버 값으로 맞춘다", () => {
    const { result, rerender } = renderBookmark();

    rerender({
      race: createRace({ bookmarkedByMe: true, bookmarkedMemberCount: 15 }),
    });

    expect(result.current.isRaceBookmarkedByMe).toBe(true);
    expect(result.current.bookmarkedMemberCount).toBe(15);
  });
});
