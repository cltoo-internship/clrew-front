import { CSSProperties } from "react";

import { CardRecord } from "@/core/challenge/types";

export const STICKER_CATEGORIES = [
  "PROUD",
  "TIRED",
  "WILL",
  "ROUTINE",
] as const;

export type StickerCategory = (typeof STICKER_CATEGORIES)[number];

const STICKER_PATH = "/images/challenge/stickers";

// stickerKey 는 DB 에 저장되므로 이름을 바꾸지 않는다
export const STICKER_CATALOG = {
  PROUD_1: { category: "PROUD", src: `${STICKER_PATH}/proud-1.png` },
  PROUD_2: { category: "PROUD", src: `${STICKER_PATH}/proud-2.png` },
  PROUD_3: { category: "PROUD", src: `${STICKER_PATH}/proud-3.png` },
  PROUD_4: { category: "PROUD", src: `${STICKER_PATH}/proud-4.png` },
  PROUD_5: { category: "PROUD", src: `${STICKER_PATH}/proud-5.png` },
  PROUD_6: { category: "PROUD", src: `${STICKER_PATH}/proud-6.png` },
  PROUD_7: { category: "PROUD", src: `${STICKER_PATH}/proud-7.png` },
  PROUD_8: { category: "PROUD", src: `${STICKER_PATH}/proud-8.png` },
  PROUD_9: { category: "PROUD", src: `${STICKER_PATH}/proud-9.png` },
  TIRED_1: { category: "TIRED", src: `${STICKER_PATH}/tired-1.png` },
  TIRED_2: { category: "TIRED", src: `${STICKER_PATH}/tired-2.png` },
  TIRED_3: { category: "TIRED", src: `${STICKER_PATH}/tired-3.png` },
  TIRED_4: { category: "TIRED", src: `${STICKER_PATH}/tired-4.png` },
  WILL_1: { category: "WILL", src: `${STICKER_PATH}/will-1.png` },
  WILL_2: { category: "WILL", src: `${STICKER_PATH}/will-2.png` },
  WILL_3: { category: "WILL", src: `${STICKER_PATH}/will-3.png` },
  WILL_4: { category: "WILL", src: `${STICKER_PATH}/will-4.png` },
  WILL_5: { category: "WILL", src: `${STICKER_PATH}/will-5.png` },
  WILL_6: { category: "WILL", src: `${STICKER_PATH}/will-6.png` },
  WILL_7: { category: "WILL", src: `${STICKER_PATH}/will-7.svg` },
  WILL_8: { category: "WILL", src: `${STICKER_PATH}/will-8.svg` },
  ROUTINE_1: { category: "ROUTINE", src: `${STICKER_PATH}/routine-1.png` },
  ROUTINE_2: { category: "ROUTINE", src: `${STICKER_PATH}/routine-2.png` },
  ROUTINE_3: { category: "ROUTINE", src: `${STICKER_PATH}/routine-3.png` },
} as const satisfies Record<string, { category: StickerCategory; src: string }>;

export type StickerKey = keyof typeof STICKER_CATALOG;

export const isStickerKey = (key: string): key is StickerKey =>
  Object.hasOwn(STICKER_CATALOG, key);

// 기록과 스티커의 x, y 는 9:16 무대 기준 % 이고 요소의 가운데를 가리킨다
export const getCardItemStyle = ({
  x,
  y,
  scale,
  rotation,
}: Pick<CardRecord, "x" | "y" | "scale" | "rotation">): CSSProperties => ({
  left: `${x}%`,
  top: `${y}%`,
  transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
});
