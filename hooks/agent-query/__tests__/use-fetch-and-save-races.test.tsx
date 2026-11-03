import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useFetchAndSaveRaces } from "@/hooks/agent-query/use-fetch-and-save-races";

const { fetchAndSaveRaces, handleApiErrorToast } = vi.hoisted(() => ({
  fetchAndSaveRaces: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/race/race-agent", () => ({
  RaceAgent: { fetchAndSaveRaces },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));
vi.mock("sonner", () => ({ toast: vi.fn() }));

describe("useFetchAndSaveRaces", () => {
  beforeEach(() => {
    fetchAndSaveRaces.mockReset();
    handleApiErrorToast.mockReset();
  });

  it("가져온 결과를 담고 진행 상태를 푼다", async () => {
    fetchAndSaveRaces.mockResolvedValue({
      statusFlag: true,
      message: "대회 정보를 가져왔습니다.",
      data: { fetchedCount: 11, failedCount: 0 },
    });
    const { result } = renderHook(() => useFetchAndSaveRaces());

    await act(() => result.current.fetchAndSaveRaces());

    expect(result.current.result).toEqual({ fetchedCount: 11, failedCount: 0 });
    expect(result.current.isFetching).toBe(false);
  });

  it("진행 중에는 다시 요청하지 않는다", async () => {
    let resolve: (value: unknown) => void = () => {};
    fetchAndSaveRaces.mockReturnValue(new Promise(r => (resolve = r)));
    const { result } = renderHook(() => useFetchAndSaveRaces());

    act(() => {
      void result.current.fetchAndSaveRaces();
    });
    expect(result.current.isFetching).toBe(true);
    await act(() => result.current.fetchAndSaveRaces());
    await act(async () => resolve({ statusFlag: true, data: null }));

    expect(fetchAndSaveRaces).toHaveBeenCalledTimes(1);
    expect(result.current.isFetching).toBe(false);
  });

  it("서버 오류 응답은 토스트로 알리고 결과는 비워 둔다", async () => {
    const error = {
      errorCode: "E004",
      errorMessage: "대회 정보를 이미 가져오는 중입니다.",
    };
    fetchAndSaveRaces.mockResolvedValue({ statusFlag: false, error });
    const { result } = renderHook(() => useFetchAndSaveRaces());

    await act(() => result.current.fetchAndSaveRaces());

    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
    expect(result.current.result).toBeNull();
  });
});
