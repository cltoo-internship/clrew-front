import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useStickerGesture } from "@/hooks/use-sticker-gesture";

const container = document.createElement("div");
const item = document.createElement("div");
item.setAttribute("data-card-item", "");
container.append(item);
container.getBoundingClientRect = () => new DOMRect(0, 0, 200, 400);

const pointer = (
  pointerId: number,
  clientX: number,
  clientY: number,
  target: Element = item,
  isPrimary = false,
) => ({ pointerId, clientX, clientY, target, isPrimary });

describe("useStickerGesture", () => {
  const onChange = vi.fn();
  const onTap = vi.fn();

  const renderGesture = () =>
    renderHook(() =>
      useStickerGesture({ current: container }, onChange, onTap),
    );

  beforeEach(() => {
    onChange.mockClear();
    onTap.mockClear();
  });

  it("움직이지 않고 떼면 항목을 눌렀는지와 함께 누르기를 알린다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100, item, true));
      result.current.onPointerUp(pointer(1, 100, 100));
      result.current.onPointerDown(pointer(2, 50, 50, container, true));
      result.current.onPointerUp(pointer(2, 50, 50, container));
    });

    expect(onTap.mock.calls).toEqual([[true], [false]]);
  });

  it("손끝이 조금 흔들린 정도는 누르기로 본다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100, item, true));
      result.current.onPointerMove(pointer(1, 104, 104));
      result.current.onPointerUp(pointer(1, 104, 104));
    });

    expect(onTap).toHaveBeenCalledWith(true);
  });

  it("끌고 나서 떼면 누르기로 보지 않는다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100, item, true));
      result.current.onPointerMove(pointer(1, 130, 100));
      result.current.onPointerMove(pointer(1, 100, 100));
      result.current.onPointerUp(pointer(1, 100, 100));
    });

    expect(onTap).not.toHaveBeenCalled();
  });

  it("사진 빈 곳에서 밀고 떼도 누르기로 보지 않는다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100, container, true));
      result.current.onPointerMove(pointer(1, 130, 100, container));
      result.current.onPointerUp(pointer(1, 130, 100, container));
    });

    expect(onTap).not.toHaveBeenCalled();
  });

  it("두 손가락이 닿았으면 손을 떼도 누르기로 보지 않는다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0, container, true));
      result.current.onPointerDown(pointer(2, 100, 0, container));
      result.current.onPointerUp(pointer(2, 100, 0, container));
      result.current.onPointerUp(pointer(1, 0, 0, container));
    });

    expect(onTap).not.toHaveBeenCalled();
  });

  it("취소되면 누르기로 보지 않는다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0, item, true));
      result.current.onPointerCancel(pointer(1, 0, 0));
      result.current.onPointerUp(pointer(1, 0, 0));
    });

    expect(onTap).not.toHaveBeenCalled();
  });

  it("한 손가락으로 움직이면 카드 비율로 이동량을 알린다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100));
      result.current.onPointerMove(pointer(1, 120, 140));
    });

    expect(onChange).toHaveBeenCalledWith({
      type: "drag",
      dxPercent: 10,
      dyPercent: 10,
    });
  });

  it("이어서 움직이면 지난 위치와의 차이만 알린다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100));
      result.current.onPointerMove(pointer(1, 120, 100));
      result.current.onPointerMove(pointer(1, 140, 100));
    });

    expect(onChange).toHaveBeenLastCalledWith({
      type: "drag",
      dxPercent: 10,
      dyPercent: 0,
    });
  });

  it("빈 곳에서 시작한 손가락은 무시한다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 100, 100, container));
      result.current.onPointerMove(pointer(1, 120, 140, container));
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("둘째 손가락은 캔버스 어디서든 두 손가락 제스처가 된다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0));
      result.current.onPointerDown(pointer(2, 100, 0, container));
      result.current.onPointerMove(pointer(2, 200, 0, container));
    });

    expect(onChange).toHaveBeenCalledWith({
      type: "pinch",
      previous: [
        { x: 100, y: 0 },
        { x: 0, y: 0 },
      ],
      current: [
        { x: 200, y: 0 },
        { x: 0, y: 0 },
      ],
    });
  });

  it("한 손가락을 떼면 남은 손가락으로 이동을 이어 간다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0));
      result.current.onPointerDown(pointer(2, 100, 0));
      result.current.onPointerUp(pointer(2, 100, 0));
      result.current.onPointerMove(pointer(1, 20, 0));
    });

    expect(onChange).toHaveBeenLastCalledWith({
      type: "drag",
      dxPercent: 10,
      dyPercent: 0,
    });
  });

  it("두 손가락 모두 빈 곳에서 시작해도 두 손가락 제스처가 된다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0, container));
      result.current.onPointerDown(pointer(2, 100, 0, container));
      result.current.onPointerMove(pointer(2, 200, 0, container));
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ type: "pinch" }),
    );
  });

  it("끝을 받지 못한 손가락이 있어도 새 터치는 처음부터 센다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0));
      result.current.onPointerDown(pointer(2, 100, 0, item, true));
      result.current.onPointerMove(pointer(2, 120, 0));
    });

    expect(onChange).toHaveBeenLastCalledWith({
      type: "drag",
      dxPercent: 10,
      dyPercent: 0,
    });
  });

  it("손가락을 떼거나 취소되면 더 알리지 않는다", () => {
    const { result } = renderGesture();

    act(() => {
      result.current.onPointerDown(pointer(1, 0, 0));
      result.current.onPointerCancel(pointer(1, 0, 0));
      result.current.onPointerMove(pointer(1, 20, 0));
    });

    expect(onChange).not.toHaveBeenCalled();
  });
});
