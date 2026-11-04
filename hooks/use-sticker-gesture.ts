import { PointerEvent, RefObject, useRef } from "react";

import {
  GesturePoint,
  StickerGesture,
} from "@/core/challenge/sticker-transform";

const CARD_ITEM_SELECTOR = "[data-card-item]";

type GesturePointerEvent = Pick<
  PointerEvent,
  "pointerId" | "clientX" | "clientY" | "target" | "isPrimary"
>;

const toPoint = ({ clientX, clientY }: GesturePointerEvent): GesturePoint => ({
  x: clientX,
  y: clientY,
});

// 한 손가락은 카드 항목을 눌렀을 때만 이동하고, 두 손가락은 캔버스 어디서든 크기와 회전을 바꾼다
export function useStickerGesture(
  containerRef: RefObject<HTMLElement>,
  onChange: (gesture: StickerGesture) => void,
) {
  const pointersRef = useRef(new Map<number, GesturePoint>());
  const isActiveRef = useRef(false);

  const onPointerDown = (event: GesturePointerEvent) => {
    const pointers = pointersRef.current;

    // 끝을 받지 못한 손가락이 남아 있어도 새 터치는 처음부터 센다
    if (event.isPrimary) {
      pointers.clear();
      isActiveRef.current = false;
    }
    if (pointers.size >= 2) return;

    const item =
      event.target instanceof Element
        ? event.target.closest(CARD_ITEM_SELECTOR)
        : null;

    // 마우스도 카드 밖까지 이어서 움직이게 하고, click 이 항목으로 가도록 항목에 잡아 둔다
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

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: releasePointer,
    onPointerCancel: releasePointer,
  };
}
