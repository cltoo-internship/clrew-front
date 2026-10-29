import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, locales } from "@/localization/config";

// 기본 로케일(ko) 문구 위에 해당 로케일 문구를 덮는다. 번역이 없는 네임스페이스는 ko 로 보인다.
export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as (typeof locales)[number])) notFound();

  const defaultMessages = (await import(`./messages/${DEFAULT_LOCALE}.json`))
    .default;
  const localeMessages = (await import(`./messages/${locale}.json`)).default;

  return {
    messages: { ...defaultMessages, ...localeMessages },
  };
});
