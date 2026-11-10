import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  getSnapIndex,
  useSnapCarouselIndex,
} from "@/hooks/use-snap-carousel-index";

describe("getSnapIndex", () => {
  it("스크롤 위치를 가장 가까운 장 순서로 바꾸고 범위를 벗어나지 않는다", () => {
    expect(getSnapIndex(0, 390, 4)).toBe(0);
    expect(getSnapIndex(200, 390, 4)).toBe(1);
    expect(getSnapIndex(780, 390, 4)).toBe(2);
    expect(getSnapIndex(5000, 390, 4)).toBe(3);
    expect(getSnapIndex(-30, 390, 4)).toBe(0);
    expect(getSnapIndex(100, 0, 4)).toBe(0);
  });
});

describe("useSnapCarouselIndex", () => {
  it("스크롤하면 현재 장 순서가 바뀐다", () => {
    const { result } = renderHook(() => useSnapCarouselIndex(4));
    const container = document.createElement("div");
    Object.defineProperty(container, "clientWidth", { value: 390 });
    container.scrollLeft = 780;
    (result.current.containerRef as { current: HTMLDivElement }).current =
      container;

    expect(result.current.index).toBe(0);
    act(() => result.current.handleScroll());
    expect(result.current.index).toBe(2);
  });

  it("initialIndex 를 주면 처음 그릴 때 그 장으로 스크롤하고 그 장 순서로 시작한다", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    const Carousel = () => {
      const { containerRef, index } = useSnapCarouselIndex(2, 1);
      return (
        <div ref={containerRef} data-testid="carousel" data-index={index}>
          <div />
          <div />
        </div>
      );
    };

    render(<Carousel />);
    const carousel = screen.getByTestId("carousel");

    expect(carousel.scrollLeft).toBe(300);
    expect(carousel.dataset.index).toBe("1");
    vi.restoreAllMocks();
  });

  it("옆 장이 보이는 캐러셀은 장 사이 간격으로 계산한다", () => {
    const { result } = renderHook(() => useSnapCarouselIndex(3));
    const container = document.createElement("div");
    Object.defineProperty(container, "clientWidth", { value: 390 });
    [100, 314, 528].forEach(offsetLeft => {
      const slide = document.createElement("div");
      Object.defineProperty(slide, "offsetLeft", { value: offsetLeft });
      container.append(slide);
    });
    container.scrollLeft = 428;
    (result.current.containerRef as { current: HTMLDivElement }).current =
      container;

    act(() => result.current.handleScroll());
    expect(result.current.index).toBe(2);
  });
});
