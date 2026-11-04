import { EnumObject } from "@/util/enum-utils";

/*
 * 옛 거리 미션 시안의 카드 enum. mock(lib/mock)과 아직 옮기지 않은 화면만 쓴다.
 * 새 화면은 core/challenge/enums.ts 를 쓰고, 화면을 모두 옮기면 이 파일을 지운다.
 */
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
