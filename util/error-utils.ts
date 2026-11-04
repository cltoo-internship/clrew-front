import { StatusCodes } from "http-status-codes";

import { toast } from "@/hooks/use-toast";
import { components } from "@/public/generated/types/api";

export type ApiErrorType = components["schemas"]["ApiError"];

export const ERROR_MESSAGES_FROM_SERVER = {
  AUTHENTICATION: "로그인을 해주세요.",
  NETWORK_ERROR_MESSAGE: "인터넷 연결을 확인한 뒤 다시 시도해 주세요.",
  UNEXPECTED_ERROR_MESSAGE:
    "예상치 못한 에러가 발생했습니다. 다시 시도해주세요.",
  TIMEOUTS: ["Handshake inactivity timeout", "connect ETIMEDOUT"],
};

export const isTimeoutErrorFromServer = (message: string): boolean =>
  ERROR_MESSAGES_FROM_SERVER.TIMEOUTS.some(timeoutMsg =>
    message.includes(timeoutMsg),
  );

/** 브라우저별 fetch 네트워크 실패 메시지 (서버 응답 없이 fetch 자체가 거부된 경우) */
const NETWORK_FETCH_ERROR_MESSAGES = [
  "Failed to fetch", // Chrome/Edge
  "Load failed", // Safari
  "NetworkError when attempting to fetch resource.", // Firefox
];

/**
 * 서버에 도달하지 못한 네트워크 오류인지 (오프라인, 서버 다운, DNS/CORS 실패 등).
 * 이 경우 error.message 가 "Failed to fetch" 같은 영문 원문이라 그대로 노출하지 않고
 * 인터넷 연결 확인 안내로 바꿔 보여준다. HTTP 응답을 받은 오류(status 있음)는 해당하지 않는다.
 */
export const isNetworkFetchError = (error: unknown): boolean => {
  if (!error || typeof error !== "object") return false;
  const { status, message } = error as { status?: unknown; message?: unknown };
  if (status != null) return false;
  return (
    typeof message === "string" &&
    NETWORK_FETCH_ERROR_MESSAGES.some(text => message.includes(text))
  );
};

/**
 * throwErrorIfResIsError 가 던지는 에러. 백엔드 ApiResponse 봉투의 error 를 평탄화해서 담는다.
 *  - errorMessage  : 사용자에게 보여줄 문구 (error.errorMessage ?? message)
 *  - errorMessages : 필드별 문구 ({ email: "형식이 올바르지 않습니다." })
 *  - response      : 서버 응답 원문
 */
export class ApiRequestError extends Error {
  status: number;
  statusText: string;
  errorMessage: string;
  errorMessages: Record<string, string> | null;
  errorCode?: ApiErrorType["errorCode"];
  response?: unknown;

  constructor(init: {
    message: string;
    status: number;
    statusText: string;
    errorMessage: string;
    errorMessages?: Record<string, string> | null;
    errorCode?: ApiErrorType["errorCode"];
    response?: unknown;
  }) {
    super(init.message);
    this.name = "ApiRequestError";
    this.status = init.status;
    this.statusText = init.statusText;
    this.errorMessage = init.errorMessage;
    this.errorMessages = init.errorMessages ?? null;
    this.errorCode = init.errorCode;
    this.response = init.response;
  }
}

export const isNotFoundError = (error: unknown) =>
  error instanceof ApiRequestError && error.status === StatusCodes.NOT_FOUND;

export const logErrorSafely = (error: unknown): void => {
  if (error && typeof error === "object") {
    try {
      console.error(error);
      console.error(JSON.stringify(error, null, 2));
    } catch {
      console.error("Error (non-serializable object):", error);
    }
  } else {
    console.error("Error:", error);
  }
};

/*
 * fetch 응답이 2xx 가 아니면 ApiRequestError 로 던진다. agent.ts 의 모든 요청이 이걸 거친다.
 * 401 처리(토큰 삭제 + 로그인 페이지 이동)는 인증을 붙일 때 여기에 추가한다.
 */
export const throwErrorIfResIsError = async (res: Response) => {
  if (res.ok) return res;

  console.error("🔴 API Error:", {
    status: res.status,
    statusText: res.statusText,
    url: res.url,
  });

  const responseText = await res.text();

  let errorBody: {
    message?: string;
    error?: Partial<ApiErrorType>;
  } | null = null;
  try {
    errorBody = responseText ? JSON.parse(responseText) : null;
  } catch {
    errorBody = null;
  }

  // JSON 이 아니면(프록시 오류 페이지 등) 상태 코드만 담아 던진다
  if (!errorBody) {
    throw new ApiRequestError({
      message: `HTTP ${res.status}: ${res.statusText}`,
      status: res.status,
      statusText: res.statusText,
      errorMessage:
        res.status === StatusCodes.UNAUTHORIZED
          ? ERROR_MESSAGES_FROM_SERVER.AUTHENTICATION
          : `HTTP ${res.status}: ${res.statusText}`,
    });
  }

  const errorMessage =
    errorBody.error?.errorMessage ||
    errorBody.message ||
    "확인되지 않은 오류가 발생하였습니다.";

  throw new ApiRequestError({
    message: errorMessage,
    status: res.status,
    statusText: res.statusText,
    errorMessage,
    errorMessages: errorBody.error?.errorMessages ?? null,
    errorCode: errorBody.error?.errorCode,
    response: errorBody,
  });
};

/*
 * 페이지/훅에서 API 호출 실패를 사용자에게 알리는 공통 처리. catch 블록에서 이것만 호출한다.
 *   - 네트워크 실패 → 인터넷 연결 안내
 *   - 그 외 → 서버 문구(errorMessage) + 필드별 문구(errorMessages) 를 줄바꿈으로 합쳐 warning 토스트
 */
export function handleApiErrorToast(error: unknown) {
  console.error("API Error:", error);
  if (!error) {
    return;
  }

  // 401 은 인증 계층(토큰 삭제 → 로그인 이동)이 처리하므로 토스트를 띄우지 않는다
  if ((error as { status?: number })?.status === StatusCodes.UNAUTHORIZED) {
    return;
  }

  if (isNetworkFetchError(error)) {
    toast({
      title: ERROR_MESSAGES_FROM_SERVER.NETWORK_ERROR_MESSAGE,
      variant: "warning",
      duration: 6000,
    });
    return;
  }

  const e = error as Partial<ApiRequestError> & { message?: string };
  let messages: string[] = [];

  if (e.errorMessage) {
    messages.push(e.errorMessage);
  } else if (e.message) {
    messages.push(e.message);
  }

  if (e.errorMessages) {
    messages = messages.concat(Object.values(e.errorMessages));
  }

  if (messages.length === 0) {
    messages.push("알 수 없는 오류가 발생했습니다.");
  }

  toast({
    title: messages.join("\n"),
    variant: "warning",
    duration: 6000,
  });
}
