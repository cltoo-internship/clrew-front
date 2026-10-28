import { EnumObject } from "@/util/enum-utils";

// 사진 없이 인증할 때 쓰는 기본 인증카드 템플릿
export const CertificationTemplateTypes = {
  TRACK: { value: "TRACK" },
  LIME: { value: "LIME" },
  PAPER: { value: "PAPER" },
} as const satisfies EnumObject;

export type CertificationTemplate = keyof typeof CertificationTemplateTypes;

// optionLabel 이 화면에 보이는 이모지다
export const CheerEmojiTypes = {
  FIRE: { optionLabel: "🔥", value: "FIRE" },
  CLAP: { optionLabel: "👏", value: "CLAP" },
  MUSCLE: { optionLabel: "💪", value: "MUSCLE" },
  THUMBS_UP: { optionLabel: "👍", value: "THUMBS_UP" },
  RUNNER: { optionLabel: "🏃", value: "RUNNER" },
  HEART: { optionLabel: "❤️", value: "HEART" },
  PARTY: { optionLabel: "🎉", value: "PARTY" },
  LAUGH: { optionLabel: "😆", value: "LAUGH" },
  GOLD_MEDAL: { optionLabel: "🥇", value: "GOLD_MEDAL" },
  BOLT: { optionLabel: "⚡", value: "BOLT" },
} as const satisfies EnumObject;

export type CheerEmoji = keyof typeof CheerEmojiTypes;
