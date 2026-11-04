import queryString from "query-string";

import { ACCESS_TOKEN_COOKIE_NAME } from "@/constants/auth";
import { getCookieSafely } from "@/util/cookie-util";
import { throwErrorIfResIsError } from "@/util/error-utils";

// 기본은 같은 origin 의 /api/v1. dev 는 next.config 의 rewrite, 운영은 로드밸런서가 백엔드로 보낸다.
const API_ROOT = process.env.NEXT_PUBLIC_API_ROOT ?? "";

const getHeaders = (): Record<string, string> => {
  const accessToken = getCookieSafely(ACCESS_TOKEN_COOKIE_NAME);
  return {
    "Content-Type": "application/json",
    ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
  };
};

// 서버 deleteSuccess 는 204 라 본문이 없어 res.json() 이 실패한다. 서버가 보내려던 성공 봉투로 채운다
const NO_CONTENT_SUCCESS = '{"status":"success","statusFlag":true}';

// 기본 요청 객체. 직접 쓰지 말고 type-safe-agent.ts 의 typeSafeGet/Post/... 를 통해 호출한다.
const requests = {
  del: <T>(
    url: string,
    body?: object,
    headers?: Record<string, string>,
  ): Promise<T> =>
    fetch(`${API_ROOT}${url}`, {
      method: "DELETE",
      headers: { ...getHeaders(), ...headers },
      ...(body && { body: JSON.stringify(body) }),
      credentials: "include",
    })
      .then(throwErrorIfResIsError)
      .then(res => res.text())
      .then(text => JSON.parse(text || NO_CONTENT_SUCCESS)),

  get: async <T>(
    url: string,
    query?: object,
    headers?: Record<string, string>,
  ): Promise<T> => {
    const fullUrl = query
      ? `${API_ROOT}${url}?${queryString.stringify(query)}`
      : `${API_ROOT}${url}`;
    const res = await fetch(fullUrl, {
      method: "GET",
      headers: { ...getHeaders(), ...headers },
      credentials: "include",
    });
    const resConsideringError = await throwErrorIfResIsError(res);
    return await resConsideringError.json();
  },

  put: <T>(
    url: string,
    body: object,
    headers?: Record<string, string>,
  ): Promise<T> =>
    fetch(`${API_ROOT}${url}`, {
      method: "PUT",
      headers: { ...getHeaders(), ...headers },
      body: JSON.stringify(body),
      credentials: "include",
    })
      .then(throwErrorIfResIsError)
      .then(res => res.json()),

  patch: <T>(
    url: string,
    body: object,
    headers?: Record<string, string>,
  ): Promise<T> =>
    fetch(`${API_ROOT}${url}`, {
      method: "PATCH",
      headers: { ...getHeaders(), ...headers },
      body: JSON.stringify(body),
      credentials: "include",
    })
      .then(throwErrorIfResIsError)
      .then(res => res.json()),

  post: <T>(
    url: string,
    body: object,
    headers?: Record<string, string>,
  ): Promise<T> =>
    fetch(`${API_ROOT}${url}`, {
      method: "POST",
      headers: { ...getHeaders(), ...headers },
      body: JSON.stringify(body),
      credentials: "include",
    })
      .then(throwErrorIfResIsError)
      .then(res => res.json()),

  postForm: async <T>(
    url: string,
    formData: FormData,
    headers?: Record<string, string>,
  ): Promise<T> => {
    // FormData 는 브라우저가 boundary 포함 Content-Type 을 자동 설정하도록 헤더에서 뺀다
    const { "Content-Type": _contentType, ...baseHeaders } = getHeaders();
    const res = await fetch(`${API_ROOT}${url}`, {
      method: "POST",
      headers: { ...baseHeaders, ...headers },
      body: formData,
      credentials: "include",
    });
    const checked = await throwErrorIfResIsError(res);
    return await checked.json();
  },

  putForm: async <T>(
    url: string,
    formData: FormData,
    headers?: Record<string, string>,
  ): Promise<T> => {
    const { "Content-Type": _contentType, ...baseHeaders } = getHeaders();
    const res = await fetch(`${API_ROOT}${url}`, {
      method: "PUT",
      headers: { ...baseHeaders, ...headers },
      body: formData,
      credentials: "include",
    });
    const checked = await throwErrorIfResIsError(res);
    return await checked.json();
  },
};

export { requests };
