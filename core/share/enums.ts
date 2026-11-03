import { EnumObject } from "@/util/enum-utils";

// 이미지 공유 시트의 공유 대상. 순서대로 버튼이 놓인다
export const ImageShareTargetTypes = {
  KAKAO: { value: "KAKAO", icon: "/images/share/kakaotalk.svg" },
  INSTAGRAM: { value: "INSTAGRAM", icon: "/images/share/instagram.svg" },
  SAVE: { value: "SAVE", icon: "/images/share/save.svg" },
} as const satisfies EnumObject;

export type ImageShareTarget = keyof typeof ImageShareTargetTypes;
