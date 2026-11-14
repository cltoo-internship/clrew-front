import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useScrollPastElementOnEntry } from "@/hooks/use-scroll-past-element-on-entry";

const HEADER_HEIGHT = 48;

const createElement = (bottom: number) => {
  const element = document.createElement("div");
  element.getBoundingClientRect = () => new DOMRect(0, bottom - 300, 390, 300);
  return element;
};

describe("useScrollPastElementOnEntry", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("영역 아래 끝이 헤더 선에 닿게 한 번 스크롤한다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    const element = createElement(600);

    const { rerender } = renderHook(
      ({ enabled }) =>
        useScrollPastElementOnEntry({
          element,
          topOffset: HEADER_HEIGHT,
          enabled,
        }),
      { initialProps: { enabled: true } },
    );
    rerender({ enabled: true });

    expect(scrollBy).toHaveBeenCalledTimes(1);
    expect(scrollBy).toHaveBeenCalledWith({ top: 552 });
  });

  it("꺼져 있거나 영역이 아직 없으면 스크롤하지 않는다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});

    renderHook(() =>
      useScrollPastElementOnEntry({
        element: createElement(600),
        topOffset: HEADER_HEIGHT,
        enabled: false,
      }),
    );
    renderHook(() =>
      useScrollPastElementOnEntry({
        element: null,
        topOffset: HEADER_HEIGHT,
        enabled: true,
      }),
    );

    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("영역이 이미 헤더 위로 지나갔으면 그대로 둔다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});

    renderHook(() =>
      useScrollPastElementOnEntry({
        element: createElement(20),
        topOffset: HEADER_HEIGHT,
        enabled: true,
      }),
    );

    expect(scrollBy).not.toHaveBeenCalled();
  });
});
