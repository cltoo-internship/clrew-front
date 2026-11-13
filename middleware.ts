import createMiddleware from "next-intl/middleware";

import {
  DEFAULT_LOCALE,
  localePrefix,
  locales,
  pathnames,
} from "@/localization/config";

/*
 * 로케일 처리만 한다: /signin → /ko/signin 처럼 locale 이 없는 경로를 307 로 보낸다.
 * (그래서 router.push("/signin") 처럼 locale 없이 써도 된다. `/${locale}/...` 를 직접 붙이지 않는다)
 * 인증 게이트가 필요해지면 intlMiddleware 를 호출한 "뒤에" 쿠키를 보고 redirect 를 추가한다 (리다이렉트 루프 방지).
 */
export default createMiddleware({
  defaultLocale: DEFAULT_LOCALE,
  locales,
  pathnames,
  localePrefix,
});

export const config = {
  // 정적 파일·_next·백엔드 API(/api/v1)·로컬 S3 프록시(/media-proxy)는 제외. (Next api 라우트는 app/[locale]/api 아래에 두면 locale redirect 를 거쳐 도달한다)
  matcher: ["/((?!api/v1|media-proxy|_next|.*\\..*).*)"],
};
