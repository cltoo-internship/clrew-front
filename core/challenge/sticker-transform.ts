import {
  CardSticker,
  CertificationCardDraft,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";

// 서버 CertificationCardDesign.stickers 의 @Size(max = 3) 와 같다. 넘기면 400 이 난다
export const MAX_CARD_STICKERS = 3;

// 9:16 무대를 4:5 로 잘랐을 때 남는 세로 범위(%)
export const FEED_SAFE_AREA = { top: 14.84, bottom: 85.16 };

const MIN_SCALE = 0.3;
const MAX_SCALE = 3;

type CardItemTransform = Pick<CardSticker, "x" | "y" | "scale" | "rotation">;

export interface GesturePoint {
  x: number;
  y: number;
}

export type GesturePoints = readonly [GesturePoint, GesturePoint];

export type StickerGesture =
  | { type: "drag"; dxPercent: number; dyPercent: number }
  | { type: "pinch"; previous: GesturePoints; current: GesturePoints };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const getDistance = ([a, b]: GesturePoints) => Math.hypot(b.x - a.x, b.y - a.y);

const getAngle = ([a, b]: GesturePoints) =>
  (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

// atan2 는 ±180 에서 값이 뒤집히므로 -180~180 범위의 차이로 바꾼다
const getAngleDelta = (from: number, to: number) =>
  ((to - from + 540) % 360) - 180;

export const applyStickerDrag = <T extends CardItemTransform>(
  element: T,
  dxPercent: number,
  dyPercent: number,
): T => ({
  ...element,
  x: clamp(element.x + dxPercent, 0, 100),
  y: clamp(element.y + dyPercent, 0, 100),
});

export const applyStickerPinch = <T extends CardItemTransform>(
  element: T,
  startPointers: GesturePoints,
  currentPointers: GesturePoints,
): T => {
  const startDistance = getDistance(startPointers);
  const ratio =
    startDistance > 0 ? getDistance(currentPointers) / startDistance : 1;

  return {
    ...element,
    scale: clamp(element.scale * ratio, MIN_SCALE, MAX_SCALE),
    rotation:
      element.rotation +
      getAngleDelta(getAngle(startPointers), getAngle(currentPointers)),
  };
};

export const applyStickerGesture = <T extends CardItemTransform>(
  element: T,
  gesture: StickerGesture,
): T =>
  gesture.type === "drag"
    ? applyStickerDrag(element, gesture.dxPercent, gesture.dyPercent)
    : applyStickerPinch(element, gesture.previous, gesture.current);

export const addCardSticker = (
  stickers: CardSticker[],
  stickerKey: string,
): CardSticker[] =>
  stickers.length >= MAX_CARD_STICKERS
    ? stickers
    : [...stickers, { stickerKey, x: 50, y: 50, scale: 1, rotation: 0 }];

export const removeCardSticker = (stickers: CardSticker[], index: number) =>
  stickers.filter((_, stickerIndex) => stickerIndex !== index);

// 기록 스타일은 위치가 아니므로 바꾸기만 했으면 확인하지 않는다. 기록을 지운 것도 꾸민 것이다
export const shouldConfirmDecorationExit = ({
  stickers,
  record,
}: CertificationCardDraft) =>
  stickers.length > 0 ||
  record === null ||
  record.x !== DEFAULT_CARD_RECORD.x ||
  record.y !== DEFAULT_CARD_RECORD.y ||
  record.scale !== DEFAULT_CARD_RECORD.scale ||
  record.rotation !== DEFAULT_CARD_RECORD.rotation;

export const resetCardDecoration = (
  draft: CertificationCardDraft,
): CertificationCardDraft => ({
  ...draft,
  stickers: [],
  record: draft.record
    ? {
        ...DEFAULT_CARD_RECORD,
        style: draft.record.style,
        color: draft.record.color,
      }
    : DEFAULT_CARD_RECORD,
});
