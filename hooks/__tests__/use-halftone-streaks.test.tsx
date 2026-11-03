import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useHalftoneStreaks } from "@/hooks/use-halftone-streaks";

const createCanvas = () => {
  const context = {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    fill: vi.fn(),
    fillStyle: "",
  };
  const canvas = document.createElement("canvas");
  Object.defineProperty(canvas, "clientWidth", { value: 70 });
  Object.defineProperty(canvas, "clientHeight", { value: 70 });
  vi.spyOn(canvas, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  return { canvas, context };
};

describe("useHalftoneStreaks", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("멈춘 상태면 한 장면만 그리고 애니메이션을 돌리지 않는다", () => {
    vi.stubGlobal(
      "Path2D",
      class {
        moveTo() {}
        arc() {}
      },
    );
    const requestFrame = vi.fn();
    vi.stubGlobal("requestAnimationFrame", requestFrame);
    const { canvas, context } = createCanvas();

    renderHook(() => useHalftoneStreaks({ current: canvas }, true));

    expect(context.clearRect).toHaveBeenCalledTimes(1);
    expect(canvas.width).toBe(70);
    expect(requestFrame).not.toHaveBeenCalled();
  });

  it("움직이는 상태면 다음 프레임을 예약하고 언마운트 때 취소한다", () => {
    vi.stubGlobal(
      "Path2D",
      class {
        moveTo() {}
        arc() {}
      },
    );
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn(() => 7),
    );
    const cancelFrame = vi.fn();
    vi.stubGlobal("cancelAnimationFrame", cancelFrame);
    const { canvas } = createCanvas();

    const { unmount } = renderHook(() =>
      useHalftoneStreaks({ current: canvas }, false),
    );
    unmount();

    expect(cancelFrame).toHaveBeenCalledWith(7);
  });
});
