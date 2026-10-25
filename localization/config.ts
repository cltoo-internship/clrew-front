import { Pathnames } from "next-intl/navigation";

export const DEFAULT_LOCALE = "ko";

export const locales = ["en", "ko"] as const;
export type AppLocale = (typeof locales)[number];

// 로케일별로 경로 표기가 다를 때만 객체로 적는다. 같으면 "/path": "/path".
export const pathnames = {
  "/": "/",
  "/dashboard": "/dashboard",
  "/not-found": "/not-found",
  "/error": "/error",
} satisfies Pathnames<typeof locales>;

export const localePrefix = undefined;

export type AppPathnames = keyof typeof pathnames;
