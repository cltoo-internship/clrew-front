import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useFetchRaces } from "@/hooks/agent-query/use-fetch-races";

const { fetchRaces, handleApiErrorToast } = vi.hoisted(() => ({
  fetchRaces: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/race/race-agent", () => ({
  RaceAgent: { fetchRaces },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

describe("useFetchRaces", () => {
  beforeEach(() => {
    fetchRaces.mockReset();
    handleApiErrorToast.mockReset();
  });

  it("가져온 결과를 담고 진행 상태를 푼다", async () => {
    fetchRaces.mockResolvedValue({
      statusFlag: true,
      message: "대회 정보를 가져왔습니다.",
      data: { fetchedCount: 11, failedCount: 0 },
    });
    const { result } = renderHook(() => useFetchRaces());

    await act(() => result.current.fetchRaces());

    expect(result.current.result).toEqual({ fetchedCount: 11, failedCount: 0 });
    expect(result.current.isFetching).toBe(false);
  });

  it("진행 중에는 다시 요청하지 않는다", async () => {
    let resolve: (value: unknown) => void = () => {};
    fetchRaces.mockReturnValue(new Promise(r => (resolve = r)));
    const { result } = renderHook(() => useFetchRaces());

    act(() => {
      void result.current.fetchRaces();
    });
    expect(result.current.isFetching).toBe(true);
    await act(() => result.current.fetchRaces());
    await act(async () => resolve({ statusFlag: true, data: null }));

    expect(fetchRaces).toHaveBeenCalledTimes(1);
    expect(result.current.isFetching).toBe(false);
  });

  it("서버 오류 응답은 토스트로 알리고 결과는 비워 둔다", async () => {
    const error = { errorCode: "E004", errorMessage: "대회 정보를 이미 가져오는 중입니다." };
    fetchRaces.mockResolvedValue({ statusFlag: false, error });
    const { result } = renderHook(() => useFetchRaces());

    await act(() => result.current.fetchRaces());

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.result).toBeNull();
  });
});
