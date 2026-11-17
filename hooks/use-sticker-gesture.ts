import { PointerEvent, RefObject, useRef } from "react";

import {
  GesturePoint,
  StickerGesture,
} from "@/core/challenge/sticker-transform";

const CARD_ITEM_SELECTOR = "[data-card-item]";

// 손가락이 처음 닿은 곳에서 이 거리(px) 안에서 떨어지면 끌기가 아니라 누르기로 본다.
// 손끝은 가만히 눌러도 몇 px 씩 흔들려서 0 으로 두면 누르기가 거의 잡히지 않는다
const TAP_SLOP_PX = 8;

type GesturePointerEvent = Pick<
  PointerEvent,
  "pointerId" | "clientX" | "clientY" | "target" | "isPrimary"
>;

interface TapCandidate {
  pointerId: number;
  start: GesturePoint;
  // 카드 항목(기록·스티커)을 눌렀는지, 사진 빈 곳을 눌렀는지
  isOnItem: boolean;
}

const toPoint = ({ clientX, clientY }: GesturePointerEvent): GesturePoint => ({
  x: clientX,
  y: clientY,
});

// 한 손가락은 카드 항목을 눌렀을 때만 이동하고, 두 손가락은 캔버스 어디서든 크기와 회전을 바꾼다.
// 한 손가락으로 움직이지 않고 눌렀다 떼면 onTap 으로 알린다.
// click 으로 받지 않는 이유: 마우스는 항목을 끌고 나서 떼도 click 이 와서 끌기와 누르기를 가릴 수 없다
export function useStickerGesture(
  containerRef: RefObject<HTMLElement>,
  onChange: (gesture: StickerGesture) => void,
  onTap?: (isOnItem: boolean) => void,
) {
  const pointersRef = useRef(new Map<number, GesturePoint>());
  const isActiveRef = useRef(false);
  const tapRef = useRef<TapCandidate | null>(null);

  const onPointerDown = (event: GesturePointerEvent) => {
    const pointers = pointersRef.current;
    const item =
      event.target instanceof Element
        ? event.target.closest(CARD_ITEM_SELECTOR)
        : null;

    // 끝을 받지 못한 손가락이 남아 있어도 새 터치는 처음부터 센다.
    // 둘째 손가락이 닿으면 두 손가락 제스처라서 누르기가 아니다
    if (event.isPrimary) {
      pointers.clear();
      isActiveRef.current = false;
      tapRef.current = {
        pointerId: event.pointerId,
        start: toPoint(event),
        isOnItem: !!item,
      };
    } else {
      tapRef.current = null;
    }
    if (pointers.size >= 2) return;

    // 마우스도 카드 밖까지 이어서 움직이게 하고, pointerup 이 항목으로 가도록 항목에 잡아 둔다
    item?.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, toPoint(event));
    isActiveRef.current = isActiveRef.current || !!item || pointers.size === 2;
  };

  const onPointerMove = (event: GesturePointerEvent) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) return;

    const current = toPoint(event);
    pointers.set(event.pointerId, current);

    // 사진 빈 곳에서 손가락을 미는 것도 누르기가 아니므로 isActive 확인보다 먼저 거른다
    const tap = tapRef.current;
    if (
      tap?.pointerId === event.pointerId &&
      Math.hypot(current.x - tap.start.x, current.y - tap.start.y) > TAP_SLOP_PX
    ) {
      tapRef.current = null;
    }

    if (!isActiveRef.current) return;

    const other = Array.from(pointers).find(
      ([pointerId]) => pointerId !== event.pointerId,
    )?.[1];

    if (other) {
      onChange({
        type: "pinch",
        previous: [previous, other],
        current: [current, other],
      });
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    onChange({
      type: "drag",
      dxPercent: ((current.x - previous.x) / rect.width) * 100,
      dyPercent: ((current.y - previous.y) / rect.height) * 100,
    });
  };

  const releasePointer = (event: GesturePointerEvent) => {
    const pointers = pointersRef.current;

    pointers.delete(event.pointerId);
    if (pointers.size === 0) isActiveRef.current = false;
  };

  const onPointerUp = (event: GesturePointerEvent) => {
    const tap = tapRef.current;

    releasePointer(event);
    if (tap?.pointerId !== event.pointerId) return;

    tapRef.current = null;
    onTap?.(tap.isOnItem);
  };

  const onPointerCancel = (event: GesturePointerEvent) => {
    tapRef.current = null;
    releasePointer(event);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
  };
}
