import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMyCertification } from "@/hooks/agent-query/use-my-certification";
import { ApiRequestError } from "@/util/error-utils";

const { getMyCertification, handleApiErrorToast } = vi.hoisted(() => ({
  getMyCertification: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("@/lib/agent/wrapper/challenge/challenge-agent", () => ({
  ChallengeAgent: { getMyCertification },
}));
vi.mock("@/util/error-utils", async importOriginal => ({
  ...(await importOriginal<typeof import("@/util/error-utils")>()),
  handleApiErrorToast,
}));

describe("useMyCertification", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("실제 API 로 받는다", async () => {
    const certification = { id: 3 };
    getMyCertification.mockResolvedValue({ data: certification });

    const { result } = renderHook(() => useMyCertification(3, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(getMyCertification).toHaveBeenCalledWith(3);
    expect(result.current.certification).toEqual(certification);
  });

  it("남의 인증이나 없는 인증(404)은 토스트 없이 없는 상태가 된다", async () => {
    getMyCertification.mockRejectedValue(
      new ApiRequestError({
        message: "없음",
        status: 404,
        statusText: "Not Found",
        errorMessage: "없음",
      }),
    );

    const { result } = renderHook(() => useMyCertification(3, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.certification).toBeNull();
    expect(handleApiErrorToast).not.toHaveBeenCalled();
  });

  it("다른 오류는 토스트로 알린다", async () => {
    const error = new Error("network");
    getMyCertification.mockRejectedValue(error);

    const { result } = renderHook(() => useMyCertification(3, true));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(handleApiErrorToast).toHaveBeenCalledWith(error);
  });
});
