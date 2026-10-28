import { components } from "@/public/generated/types/api";
import { EnumObject } from "@/util/enum-utils";

/*
 *   core/{도메인}/types.ts 에 정의하는 타입은
 *     1) 비즈니스 로직의 핵심을 구성하거나 (일시적인 휘발성 데이터가 아님)
 *     2) 금액과 관련된 로직이거나
 *     3) 여러 화면·훅·util 에서 널리 참조되는 타입이다.
 *   서버 응답 타입은 api.d.ts(components["schemas"][...]) 를 먼저 쓰고, 여기서는 별칭만 둔다.
 *   enum 성격 데이터는 core/{도메인}/enums.ts 에 EnumObject 패턴(util/enum-utils.ts)으로 둔다.
 */

export type ApiError = components["schemas"]["ApiError"];

// EnumObject 패턴 예시: value 가 서버와 약속된 key string, optionLabel/searchBoxLabel 이 화면 문구
export const CommonLanguageTypes = {
  ALL: {
    searchBoxLabel: "언어 전체",
    value: "ALL",
  },
  KR: {
    optionLabel: "한국어",
    searchBoxLabel: "한국어",
    value: "KR",
    secondValue: 1,
  },
  EN: {
    optionLabel: "영어",
    searchBoxLabel: "영어",
    value: "EN",
    secondValue: 2,
  },
} as const satisfies EnumObject;

// 기간 선택(날짜 범위) 공통 타입
export type Mode = "single" | "range";

export interface SearchDateRangeType {
  start: Date | null;
  end: Date | null;
}

export type SearchDateSingleType = Date | null;

// 백엔드 공통 응답 봉투. 도메인 API 가 api.d.ts 에 생기기 전(mock 단계)에만 직접 쓴다.
export interface ApiEnvelope<T> {
  status: string;
  message?: string;
  error?: ApiError;
  data?: T;
  statusFlag: boolean;
}

// Spring Page 직렬화 결과 (CustomPageImpl)
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

// 서버 페이징 공통 파라미터 (Spring Pageable: page 는 0부터)
export interface ServerPagination {
  page: number;
  size: number;
  sort?: string[];
}
