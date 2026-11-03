import { EnumObject } from "@/util/enum-utils";

export const CertificationTemplateTypes = {
  PHOTO: { value: "PHOTO" },
  RECEIPT: { value: "RECEIPT" },
  RUN_PASS: { value: "RUN_PASS" },
  POLAROID: { value: "POLAROID" },
  MINIMAL: { value: "MINIMAL" },
  NEON: { value: "NEON" },
} as const satisfies EnumObject;

export type CertificationTemplate = keyof typeof CertificationTemplateTypes;

export const CertificationCardRatioTypes = {
  STORY: { value: "STORY", aspectClassName: "aspect-[9/16]" },
  FEED: { value: "FEED", aspectClassName: "aspect-[4/5]" },
} as const satisfies EnumObject;

export type CertificationCardRatio = keyof typeof CertificationCardRatioTypes;

export const CardDecorationKindTypes = {
  BUBBLE: { value: "BUBBLE" },
  STICKER: { value: "STICKER" },
} as const satisfies EnumObject;

export type CardDecorationKind = keyof typeof CardDecorationKindTypes;

// optionLabel 이 화면에 보이는 이모지다
export const CheerEmojiTypes = {
  FIRE: { optionLabel: "🔥", value: "FIRE" },
  CLAP: { optionLabel: "👏", value: "CLAP" },
  MUSCLE: { optionLabel: "💪", value: "MUSCLE" },
  HEART: { optionLabel: "❤️", value: "HEART" },
  THUMBS_UP: { optionLabel: "👍", value: "THUMBS_UP" },
  PARTY: { optionLabel: "🎉", value: "PARTY" },
  HEART_EYES: { optionLabel: "😍", value: "HEART_EYES" },
  RAISED_HANDS: { optionLabel: "🙌", value: "RAISED_HANDS" },
  RUNNER: { optionLabel: "🏃", value: "RUNNER" },
  SPORTS_MEDAL: { optionLabel: "🏅", value: "SPORTS_MEDAL" },
} as const satisfies EnumObject;

export type CheerEmoji = keyof typeof CheerEmojiTypes;
