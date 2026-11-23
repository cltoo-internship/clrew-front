import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRecordWheelValues } from "@/hooks/use-record-wheel-values";

describe("useRecordWheelValues", () => {
  it("한 칸만 바꾼 새 묶음을 돌려주고 값으로 들고 있는다", () => {
    const { result } = renderHook(() =>
      useRecordWheelValues([null, null, null]),
    );

    let next;
    act(() => {
      next = result.current[1](1, 28);
    });

    expect(next).toEqual([null, 28, null]);
    expect(result.current[0]).toEqual([null, 28, null]);
  });

  it("예전 렌더의 콜백으로 바꿔도 그 사이에 바뀐 다른 칸을 지우지 않는다", () => {
    const { result } = renderHook(() =>
      useRecordWheelValues([null, null, null]),
    );
    // 초 휠이 스크롤하던 시점에 잡아 둔 콜백
    const [, staleReplaceValue] = result.current;

    act(() => {
      result.current[1](1, 28);
    });
    act(() => {
      staleReplaceValue(2, 48);
    });

    expect(result.current[0]).toEqual([null, 28, 48]);
  });
});
