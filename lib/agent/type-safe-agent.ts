import { requests } from "@/lib/agent/agent";
import { paths } from "@/public/generated/types/api";

/*
 * public/generated/types/api.d.ts(백엔드 OpenAPI 에서 생성)의 paths 를 그대로 타입으로 쓰는 호출 함수들.
 * 경로 문자열 자체가 타입이라 오타·없는 API 는 컴파일 단계에서 걸린다. 비슷한 함수를 새로 만들지 말고 이걸 쓴다.
 *
 * 사용 예 (lib/agent/wrapper/{도메인}/{도메인}-agent.ts):
 *   export const SampleAgent = {
 *     getSample: (id: number) => typeSafeGet("/api/v1/public/samples/{id}", { id }),
 *     createSample: (body: SampleCreateReq) => typeSafePost("/api/v1/client/samples", body),
 *   };
 */
export type ApiMethod = "get" | "post" | "put" | "patch" | "delete";

// paths[T][M] 에 responses.200.content["*/*"] 가 존재한다면 해당 타입을 R, 없으면 never (유효하지 않은 조합)
export type ApiResponse<
  T extends keyof paths,
  M extends ApiMethod,
> = paths[T][M] extends { responses: { 200: { content: { "*/*": infer R } } } }
  ? R
  : never;

// 생성 타입은 본문이 있어도 requestBody? 로 나올 수 있고, 본문이 없는 API 는 requestBody?: never 다
type RequestBody<
  T extends keyof paths,
  M extends ApiMethod,
> = paths[T][M] extends { requestBody?: never }
  ? never
  : paths[T][M] extends {
      requestBody?: { content: { "application/json": infer B } };
    }
  ? B
  : paths[T][M] extends {
      requestBody?: { content: { "multipart/form-data": unknown } };
    }
  ? FormData
  : never;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type RequestParams = Record<string, any>;

type RequestOptions = {
  locale?: string;
};

// "/samples/{id}" + { id: 1, page: 2 } → "/samples/1?page=2" (path 변수는 치환, 나머지는 query)
function getRequestUrl(path: string, variables?: RequestParams): string {
  let url = path;
  const pathParams = (url.match(/{[^}]+}/g) ?? []).map(p =>
    p.replace(/[{}]/g, ""),
  );
  pathParams.forEach(p => {
    url = url.replace(`{${p}}`, encodeURIComponent(variables?.[p] ?? ""));
  });

  const query = Object.fromEntries(
    Object.entries(variables ?? {}).filter(
      ([key, value]) => !pathParams.includes(key) && value !== undefined,
    ),
  );

  return Object.keys(query).length > 0
    ? `${url}?${new URLSearchParams(query).toString()}`
    : url;
}

// URL 경로(/ko/...)에서 locale 추출 → 없으면 브라우저 언어 → 기본 ko
function getCurrentLocale(): string {
  if (typeof window !== "undefined") {
    const localeMatch = window.location.pathname.match(/^\/([a-z]{2})(?:\/|$)/);
    if (localeMatch) {
      return localeMatch[1];
    }
  }

  if (typeof navigator !== "undefined") {
    const browserLang = navigator.language.split("-")[0];
    if (["ko", "en"].includes(browserLang)) {
      return browserLang;
    }
  }

  return "ko";
}

// 백엔드 i18n(MessageSource) 이 Accept-Language 로 문구 언어를 고른다
function getHeadersWithLocale(locale?: string): Record<string, string> {
  return { "Accept-Language": locale || getCurrentLocale() };
}

export async function typeSafeGet<
  T extends keyof paths,
  M extends Extract<ApiMethod, "get">,
>(
  path: T,
  variables?: RequestParams,
  options?: RequestOptions,
): Promise<ApiResponse<T, M>> {
  const url = getRequestUrl(path, variables);
  const headers = getHeadersWithLocale(options?.locale);
  return await requests.get<ApiResponse<T, M>>(url, undefined, headers);
}

export async function typeSafePost<
  T extends keyof paths,
  M extends Extract<ApiMethod, "post">,
>(
  path: T,
  body: RequestBody<T, M> extends never ? undefined : RequestBody<T, M>,
  variables?: RequestParams,
  options?: RequestOptions,
): Promise<ApiResponse<T, M>> {
  const url = getRequestUrl(path, variables);
  const headers = getHeadersWithLocale(options?.locale);

  if (typeof FormData !== "undefined" && body instanceof FormData) {
    return await requests.postForm<ApiResponse<T, M>>(url, body, headers);
  }

  const typedBody = body as object | undefined;
  return await requests.post<ApiResponse<T, M>>(url, typedBody ?? {}, headers);
}

export async function typeSafeDelete<
  T extends keyof paths,
  M extends Extract<ApiMethod, "delete">,
>(
  path: T,
  variables?: RequestParams,
  options?: RequestOptions,
  body?: RequestBody<T, M> extends never ? undefined : RequestBody<T, M>,
): Promise<ApiResponse<T, M>> {
  const url = getRequestUrl(path, variables);
  const headers = getHeadersWithLocale(options?.locale);
  const typedBody = body as object | undefined;
  return await requests.del<ApiResponse<T, M>>(url, typedBody, headers);
}

export async function typeSafePut<
  T extends keyof paths,
  M extends Extract<ApiMethod, "put">,
>(
  path: T,
  body: RequestBody<T, M> extends never ? undefined : RequestBody<T, M>,
  variables?: RequestParams,
  options?: RequestOptions,
): Promise<ApiResponse<T, M>> {
  const url = getRequestUrl(path, variables);
  const headers = getHeadersWithLocale(options?.locale);
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    return await requests.putForm<ApiResponse<T, M>>(url, body, headers);
  }
  const typedBody = body as object | undefined;
  return await requests.put<ApiResponse<T, M>>(url, typedBody ?? {}, headers);
}

export async function typeSafePatch<
  T extends keyof paths,
  M extends Extract<ApiMethod, "patch">,
>(
  path: T,
  body: RequestBody<T, M> extends never ? undefined : RequestBody<T, M>,
  variables?: RequestParams,
  options?: RequestOptions,
): Promise<ApiResponse<T, M>> {
  const url = getRequestUrl(path, variables);
  const headers = getHeadersWithLocale(options?.locale);
  const typedBody = body as object | undefined;
  return await requests.patch<ApiResponse<T, M>>(url, typedBody ?? {}, headers);
}
