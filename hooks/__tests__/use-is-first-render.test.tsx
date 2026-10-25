import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useIsFirstRender } from "@/hooks/use-is-first-render";

// 훅 테스트 예시: renderHook 으로 순수 상태 전이를 검증한다 (Spring/백엔드 불필요)
describe("useIsFirstRender", () => {
  it("첫 렌더에서만 true, 리렌더 후 false", () => {
    const { result, rerender } = renderHook(() => useIsFirstRender());
    expect(result.current).toBe(true);

    rerender();
    expect(result.current).toBe(false);
  });
});
