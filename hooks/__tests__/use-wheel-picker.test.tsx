import { MutableRefObject } from "react";

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getWheelIndex,
  useWheelPicker,
  WHEEL_ITEM_HEIGHT,
} from "@/hooks/use-wheel-picker";

// 훅이 읽고 쓰는 것만 가진 가짜 스크롤 영역
const createContainer = (scrollTop = 0) => {
  const container = {
    scrollTop,
    scrollTo: vi.fn(({ top }: { top: number }) => {
      container.scrollTop = top;
    }),
  };
  return container;
};

const renderWheel = (selectedIndex: number, onChange = vi.fn()) => {
  const hook = renderHook(
    ({ index }) =>
      useWheelPicker({ count: 61, selectedIndex: index, onChange }),
    { initialProps: { index: selectedIndex } },
  );
  const container = createContainer(selectedIndex * WHEEL_ITEM_HEIGHT);
  (hook.result.current.containerRef as MutableRefObject<unknown>).current =
    container;
  return { ...hook, container, onChange };
};

describe("use-wheel-picker", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("getWheelIndex 는 스크롤 위치를 가장 가까운 칸으로 바꾸고 범위를 넘지 않는다", () => {
    expect(getWheelIndex(0, 61)).toBe(0);
    expect(getWheelIndex(WHEEL_ITEM_HEIGHT * 2 + 10, 61)).toBe(2);
    expect(getWheelIndex(WHEEL_ITEM_HEIGHT * 2 + 20, 61)).toBe(3);
    expect(getWheelIndex(-40, 61)).toBe(0);
    expect(getWheelIndex(WHEEL_ITEM_HEIGHT * 100, 61)).toBe(60);
  });

  it("굴리는 동안은 가운데 칸만 바꾸고, 멈춘 뒤에 한 번만 값을 알린다", () => {
    const { result, container, onChange } = renderWheel(0);

    act(() => {
      container.scrollTop = WHEEL_ITEM_HEIGHT * 3;
      result.current.handleScroll();
      container.scrollTop = WHEEL_ITEM_HEIGHT * 29;
      result.current.handleScroll();
    });

    expect(result.current.activeIndex).toBe(29);
    expect(onChange).not.toHaveBeenCalled();

    act(() => {
      vi.runAllTimers();
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(29);
  });

  it("굴렸다가 원래 칸으로 돌아오면 값을 알리지 않는다", () => {
    const { result, container, onChange } = renderWheel(5);

    act(() => {
      container.scrollTop = WHEEL_ITEM_HEIGHT * 7;
      result.current.handleScroll();
      container.scrollTop = WHEEL_ITEM_HEIGHT * 5;
      result.current.handleScroll();
      vi.runAllTimers();
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("바깥에서 값이 바뀌면 그 칸으로 스크롤을 맞춘다", () => {
    const { result, container, rerender } = renderWheel(0);

    rerender({ index: 12 });

    expect(container.scrollTop).toBe(WHEEL_ITEM_HEIGHT * 12);
    expect(result.current.activeIndex).toBe(12);
  });

  it("scrollToIndex 는 범위를 넘는 칸을 처음과 끝 칸으로 맞춘다", () => {
    const { result, container } = renderWheel(0);

    result.current.scrollToIndex(-1, "auto");
    expect(container.scrollTo).toHaveBeenLastCalledWith({
      top: 0,
      behavior: "auto",
    });

    result.current.scrollToIndex(99, "auto");
    expect(container.scrollTo).toHaveBeenLastCalledWith({
      top: WHEEL_ITEM_HEIGHT * 60,
      behavior: "auto",
    });
  });
});
