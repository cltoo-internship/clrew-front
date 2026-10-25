/**
 * 백엔드가 없을 때 `bun gen` 이 public/generated/types/api.d.ts 로 복사하는 최소 스키마.
 * clrew-api 의 헬스체크 + 공통 응답 봉투(ApiResponse/ApiError)만 들어 있다.
 * openapi-typescript 출력과 같은 모양(paths / components)이라 type-safe-agent 가 그대로 동작한다.
 * 실제 API 가 생기면 백엔드를 띄우고 `bun gen` 으로 덮어쓴다. 이 파일을 직접 고쳐서 타입을 "흉내"내지 않는다.
 */
export interface paths {
  "/api/v1/public/healths": {
    get: {
      responses: {
        200: {
          content: {
            "*/*": components["schemas"]["ApiResponseString"];
          };
        };
      };
    };
  };
}

export interface components {
  schemas: {
    ApiError: {
      /** @enum {string} */
      errorCode: "E000" | "E001" | "E002" | "E003" | "E004" | "E005";
      errorMessage: string;
      errorMessages?: { [key: string]: string };
    };
    ApiResponseString: {
      status: string;
      message?: string;
      error?: components["schemas"]["ApiError"];
      data?: string;
      statusFlag: boolean;
    };
  };
}

export type $defs = Record<string, never>;
export type operations = Record<string, never>;
