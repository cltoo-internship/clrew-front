import { StatusCodes } from "http-status-codes";

import { ACCESS_TOKEN_COOKIE_NAME } from "@/constants/auth";
import { ApiEnvelope, ApiError, PageResponse } from "@/core/types";
import type { ApiMethod } from "@/lib/agent/type-safe-agent";
import { getCookieSafely } from "@/util/cookie-util";
import { ApiRequestError } from "@/util/error-utils";

/*
 * 백엔드가 준비되기 전까지 agent 가 부르는 가짜 서버.
 * path 는 연동할 실제 엔드포인트를 그대로 적는다. 연동할 때는 mockApi(...) 를 typeSafeGet/Post/... 로 바꾸고
 * lib/mock 폴더를 지우면 된다. 상태는 메모리에만 있어 새로고침하면 초기 데이터로 돌아간다.
 */
const MOCK_LATENCY_MS = 200;

export class MockApiError extends Error {
  constructor(
    readonly status: number,
    readonly errorCode: ApiError["errorCode"],
    message: string,
  ) {
    super(message);
  }
}

export const mockNotFound = (message: string) =>
  new MockApiError(StatusCodes.NOT_FOUND, "E004", message);

export const mockBadRequest = (message: string) =>
  new MockApiError(StatusCodes.BAD_REQUEST, "E005", message);

// 로그인은 clrew-api 에 연동됐다. 서버처럼 access token(JWT) 의 sub 로 로그인 회원을 찾는다 (서명 검증은 하지 않는다)
export const findLoggedInMemberId = (): number | null => {
  const payload = getCookieSafely(ACCESS_TOKEN_COOKIE_NAME)?.split(".")[1];
  if (!payload) return null;
  try {
    const { sub } = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    const memberId = Number(sub);
    return Number.isInteger(memberId) ? memberId : null;
  } catch {
    return null;
  }
};

export const requireLoggedInMemberId = (): number => {
  const memberId = findLoggedInMemberId();
  if (memberId === null) {
    throw new MockApiError(
      StatusCodes.UNAUTHORIZED,
      "E001",
      "로그인을 해주세요.",
    );
  }
  return memberId;
};

export const toPage = <T>(items: T[], page = 0, size = 20): PageResponse<T> => {
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  return {
    content: items.slice(page * size, (page + 1) * size),
    totalElements: items.length,
    totalPages,
    number: page,
    size,
    first: page === 0,
    last: page >= totalPages - 1,
  };
};

export async function mockApi<T>(
  method: ApiMethod,
  path: string,
  resolve: () => T,
): Promise<ApiEnvelope<T>> {
  await new Promise(resolveDelay => setTimeout(resolveDelay, MOCK_LATENCY_MS));

  try {
    const data = structuredClone(resolve());
    console.debug(`[mock] ${method.toUpperCase()} ${path}`, data);
    return { status: "success", data, statusFlag: true };
  } catch (error) {
    if (!(error instanceof MockApiError)) throw error;
    throw new ApiRequestError({
      message: error.message,
      status: error.status,
      statusText: "",
      errorMessage: error.message,
      errorCode: error.errorCode,
    });
  }
}
