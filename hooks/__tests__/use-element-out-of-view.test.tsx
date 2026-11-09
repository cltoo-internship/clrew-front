import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useElementOutOfView } from "@/hooks/use-element-out-of-view";

const observers: MockIntersectionObserver[] = [];

class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number> = [0];
  readonly observe = vi.fn<(target: Element) => void>();
  readonly unobserve = vi.fn<(target: Element) => void>();
  readonly disconnect = vi.fn<() => void>();

  constructor(
    readonly callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.rootMargin = options?.rootMargin ?? "";
    observers.push(this);
  }

  takeRecords = () => [];
}

const createEntry = (
  target: Element,
  { isIntersecting, top }: { isIntersecting: boolean; top: number },
): IntersectionObserverEntry => {
  const rect = new DOMRect(0, top, 390, 100);
  return {
    target,
    isIntersecting,
    boundingClientRect: rect,
    intersectionRect: rect,
    intersectionRatio: isIntersecting ? 1 : 0,
    rootBounds: null,
    time: 0,
  };
};

const emit = (
  target: Element,
  state: { isIntersecting: boolean; top: number },
) => {
  const observer = observers[0];
  act(() => observer.callback([createEntry(target, state)], observer));
};

describe("useElementOutOfView", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    observers.length = 0;
  });

  it("요소가 헤더 위로 지나가면 true, 다시 보이면 false 다", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() =>
      useElementOutOfView(element, { topOffset: 48 }),
    );

    // 헤더 높이보다 1px 더 관찰 영역 위쪽을 줄여, 요소 끝이 헤더 선에 딱 닿은 순간도 지나간 것으로 잡는다
    expect(observers[0].rootMargin).toBe("-49px 0px 0px 0px");
    expect(observers[0].observe).toHaveBeenCalledWith(element);
    expect(result.current).toBe(false);

    emit(element, { isIntersecting: false, top: -120 });
    expect(result.current).toBe(true);

    emit(element, { isIntersecting: true, top: 20 });
    expect(result.current).toBe(false);
  });

  it("화면 아래쪽에 있어 안 보이는 것은 지나간 것이 아니다", () => {
    const element = document.createElement("div");
    const { result } = renderHook(() =>
      useElementOutOfView(element, { topOffset: 48 }),
    );

    emit(element, { isIntersecting: false, top: 900 });

    expect(result.current).toBe(false);
  });

  it("요소가 아직 없으면 관찰하지 않고 false 다", () => {
    const { result } = renderHook(() => useElementOutOfView(null));

    expect(observers).toHaveLength(0);
    expect(result.current).toBe(false);
  });

  it("언마운트하면 관찰을 끊는다", () => {
    const element = document.createElement("div");
    const { unmount } = renderHook(() => useElementOutOfView(element));

    unmount();

    expect(observers[0].disconnect).toHaveBeenCalledOnce();
  });
});
