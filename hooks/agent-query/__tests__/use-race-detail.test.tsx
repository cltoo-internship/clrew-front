import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RaceDetail } from "@/core/race/types";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";

const { getRaceDetail, handleApiErrorToast, profile } = vi.hoisted(() => ({
  getRaceDetail: vi.fn(),
  handleApiErrorToast: vi.fn(),
  profile: { sessionKey: null as string | null },
}));

vi.mock("@/lib/agent/wrapper/race/race-agent", () => ({
  RaceAgent: { getRaceDetail },
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const race = (bookmarkedByMe: boolean) =>
  ({ id: 7, bookmarkedByMe }) as RaceDetail;

describe("useRaceDetail", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    profile.sessionKey = null;
  });

  it("로그인 확인을 기다리지 않고 바로 부르고, 확인이 끝나도(null → 회원) 다시 부르지 않는다", async () => {
    getRaceDetail.mockResolvedValue({ data: race(true) });
    const { result, rerender } = renderHook(() => useRaceDetail(7));

    expect(getRaceDetail).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    profile.sessionKey = "member-1";
    rerender();

    expect(getRaceDetail).toHaveBeenCalledTimes(1);
    expect(result.current.race?.bookmarkedByMe).toBe(true);
  });

  it("이 화면에서 로그인하면 다시 받고, 받는 동안 로딩으로 돌리지 않는다", async () => {
    profile.sessionKey = "member-guest";
    getRaceDetail.mockResolvedValueOnce({ data: race(false) });
    const { result, rerender } = renderHook(() => useRaceDetail(7));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    getRaceDetail.mockResolvedValueOnce({ data: race(true) });
    profile.sessionKey = "member-1";
    rerender();

    expect(getRaceDetail).toHaveBeenCalledTimes(2);
    expect(result.current.isLoading).toBe(false);
    await waitFor(() => expect(result.current.race?.bookmarkedByMe).toBe(true));
  });

  it("다시 받는 사이 늦게 온 앞선 응답은 버린다", async () => {
    profile.sessionKey = "member-guest";
    let resolveFirst: (value: { data: RaceDetail }) => void = () => {};
    getRaceDetail.mockReturnValueOnce(
      new Promise(resolve => {
        resolveFirst = resolve;
      }),
    );
    const { result, rerender } = renderHook(() => useRaceDetail(7));

    getRaceDetail.mockResolvedValueOnce({ data: race(true) });
    profile.sessionKey = "member-1";
    rerender();
    await waitFor(() => expect(result.current.race?.bookmarkedByMe).toBe(true));

    await act(async () => {
      resolveFirst({ data: race(false) });
    });

    expect(result.current.race?.bookmarkedByMe).toBe(true);
  });
});
