import { EnumObject } from "@/util/enum-utils";

// colorCount 는 서버 CertificationTemplate 과 같다. 사진 카드(PHOTO)는 색을 고르지 않는다
export const CertificationTemplateTypes = {
  PHOTO: { value: "PHOTO", colorCount: 0 },
  BASIC: { value: "BASIC", colorCount: 2 },
  LIGHTNING: { value: "LIGHTNING", colorCount: 3 },
  BIB: { value: "BIB", colorCount: 2 },
  CHARACTER_1: { value: "CHARACTER_1", colorCount: 2 },
  CHARACTER_2: { value: "CHARACTER_2", colorCount: 2 },
} as const satisfies EnumObject;

export type CertificationTemplate = keyof typeof CertificationTemplateTypes;

// 저장하는 값이 아니라 카드를 그릴 때 넘기는 비율이다
export const CertificationCardRatioTypes = {
  STORY: { value: "STORY", aspectClassName: "aspect-[9/16]" },
  FEED: { value: "FEED", aspectClassName: "aspect-[4/5]" },
} as const satisfies EnumObject;

export type CertificationCardRatio = keyof typeof CertificationCardRatioTypes;

export const CardRecordColorTypes = {
  BLACK: { value: "BLACK" },
  WHITE: { value: "WHITE" },
} as const satisfies EnumObject;

export type CardRecordColor = keyof typeof CardRecordColorTypes;

// optionLabel 이 화면에 보이는 이모지다. 순서는 응원 툴팁(E4-2)에 보이는 순서다
export const CheerEmojiTypes = {
  THUMBS_UP: { optionLabel: "👍", value: "THUMBS_UP" },
  HEART: { optionLabel: "❤️", value: "HEART" },
  FIRE: { optionLabel: "🔥", value: "FIRE" },
  CLAP: { optionLabel: "👏", value: "CLAP" },
  MUSCLE: { optionLabel: "💪", value: "MUSCLE" },
  PARTY: { optionLabel: "🎉", value: "PARTY" },
  HEART_EYES: { optionLabel: "😍", value: "HEART_EYES" },
  RAISED_HANDS: { optionLabel: "🙌", value: "RAISED_HANDS" },
  RUNNER: { optionLabel: "🏃", value: "RUNNER" },
  SPORTS_MEDAL: { optionLabel: "🏅", value: "SPORTS_MEDAL" },
} as const satisfies EnumObject;

export type CheerEmoji = keyof typeof CheerEmojiTypes;
