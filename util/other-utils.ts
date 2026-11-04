import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind.config.ts의 fontSize에 정의된 시맨틱 텍스트 스타일(예: text-title-bold-16,
// text-body-regular-14)은 tailwind-merge 기본 설정상 알려진 크기 패턴이 아니라서
// "text-color" 그룹으로 잘못 분류된다. 그 결과 `cn("text-white", "text-title-bold-16")`처럼
// 컬러 클래스 뒤에 시맨틱 폰트 클래스를 합치면 twMerge가 같은 그룹 충돌로 판단해
// text-white를 지워버리고, 검정 버튼 위에 검정(기본) 글자가 얹혀 안 보이는 버그가 생긴다.
// 이 시맨틱 폰트 클래스들을 별도의 font-size 그룹으로 등록해 text-color와 충돌하지 않게 한다.
const SEMANTIC_FONT_SIZE_PATTERN =
  /^(display|headline|title|body|label|caption)-/;

//
// tailwind.config.ts의 숫자 radius(예: rounded-12)도 기본 설정이 모르는 값이라 앞의 radius를 지우지 못한다.
// 그러면 Button의 rounded-md가 함께 남고 CSS 순서상 rounded-md가 이겨서 넘긴 값이 무시된다.
// 숫자 radius를 추가하면 여기에도 추가한다.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      borderRadius: ["4", "6", "8", "12", "16", "20", "24", "32"],
    },
    classGroups: {
      "font-size": [
        { text: [(value: string) => SEMANTIC_FONT_SIZE_PATTERN.test(value)] },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function refreshWindow() {
  if (typeof window !== "undefined") window.location.reload();
}

export function randomNumber(start: number, end: number) {
  return Math.floor(Math.random() * (end - start + 1) + start);
}

// "01012345678" → "010-1234-5678"
export const formatPhoneNumber = (value: string) => {
  const number = value.replace(/[^\d]/g, "");
  return number.replace(/^(\d{2,3})(\d{3,4})(\d{4})$/, `$1-$2-$3`);
};

// "1234567890" → "123-45-67890"
export const formatBusinessLicenseNumber = (value: string) => {
  const digits = value.replace(/\D/g, "");
  const limitedDigits = digits.slice(0, 10);
  return limitedDigits.replace(/(\d{3})(\d{2})(\d{5})/, "$1-$2-$3");
};

// 사이드바/탭 활성 판정. /dashboard 와 하위 경로를 모두 활성으로 본다.
export const isPathActive = (pathname: string, linkTo: string) =>
  pathname.startsWith(linkTo + "/") || pathname === linkTo;
