// 로그인 후 돌아갈 주소. 같은 사이트 경로만 허용하고 외부 주소(//evil.com 등)는 홈으로 보낸다.
export const getSafeRedirect = (redirect: string | null) =>
  redirect?.startsWith("/") && !redirect.startsWith("//") ? redirect : "/";

export const getPathWithQuery = (
  pathname: string,
  searchParams: { toString: () => string },
) => {
  const query = searchParams.toString();
  return query ? `${pathname}?${query}` : pathname;
};

export const getAuthPath = (
  path: "/signin" | "/signup",
  redirect: string | null,
) => (redirect ? `${path}?redirect=${encodeURIComponent(redirect)}` : path);
