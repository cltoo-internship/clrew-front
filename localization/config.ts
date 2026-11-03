import { Pathnames } from "next-intl/navigation";

export const DEFAULT_LOCALE = "ko";

export const locales = ["en", "ko"] as const;
export type AppLocale = (typeof locales)[number];

// 로케일별로 경로 표기가 다를 때만 객체로 적는다. 같으면 "/path": "/path".
export const pathnames = {
  "/": "/",
  "/races/search": "/races/search",
  "/races/[raceId]": "/races/[raceId]",
  "/races/[raceId]/posts/new": "/races/[raceId]/posts/new",
  "/races/[raceId]/posts/[postId]": "/races/[raceId]/posts/[postId]",
  "/certify": "/certify",
  "/signin": "/signin",
  "/signup": "/signup",
  "/intro": "/intro",
  "/onboarding": "/onboarding",
  "/my": "/my",
  "/my/certifications/[certificationId]":
    "/my/certifications/[certificationId]",
  "/dashboard": "/dashboard",
  "/dashboard/races": "/dashboard/races",
  "/not-found": "/not-found",
  "/error": "/error",
} satisfies Pathnames<typeof locales>;

export const localePrefix = undefined;

export type AppPathnames = keyof typeof pathnames;
