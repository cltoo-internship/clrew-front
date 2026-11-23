import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useBetaFeedbackBanner } from "@/hooks/use-beta-feedback-banner";

// 테스트 런타임의 localStorage 구현이 환경마다 달라서 Map 기반 저장소로 고정한다
const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  };
};

describe("useBetaFeedbackBanner", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  it("닫은 적이 없으면 배너를 보여 준다", () => {
    const { result } = renderHook(() => useBetaFeedbackBanner());
    expect(result.current.isVisible).toBe(true);
  });

  it("닫으면 숨기고, 다시 들어와도 띄우지 않는다", () => {
    const { result } = renderHook(() => useBetaFeedbackBanner());
    act(() => result.current.dismiss());
    expect(result.current.isVisible).toBe(false);

    const { result: revisited } = renderHook(() => useBetaFeedbackBanner());
    expect(revisited.current.isVisible).toBe(false);
  });
});
