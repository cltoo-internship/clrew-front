"use client";

import * as React from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Wordmark } from "@/components/layout/wordmark";
import { RequireLogin } from "@/components/member/require-login";
import { useLoadMyProfile } from "@/hooks/agent-query/use-load-my-profile";
import { cn, isPathActive } from "@/util/other-utils";

// 관리자 사이드바 메뉴. 도메인이 늘면 여기에 추가한다 (경로는 locale 없이 적는다. middleware 가 붙여준다)
const MENUS = [{ key: "races", href: "/dashboard/races" }] as const;

/*
 * 관리자(dashboard) 공통 레이아웃: 좌측 사이드바 + 콘텐츠.
 * ADMIN 이 아니면 RequireLogin 이 로그인 화면(비로그인)이나 홈(권한 없음)으로 보낸다.
 * 화면 가드일 뿐이고 실제 권한 검사는 백엔드 SecurityConfig 가 admin API 에서 한다.
 */
const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const t = useTranslations("DashboardMenu");
  const pathname = usePathname() ?? "";
  // /ko/dashboard/... → /dashboard/... (locale 제거 후 메뉴 활성 비교)
  const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, "");
  useLoadMyProfile();

  return (
    <RequireLogin role="ADMIN">
      <div className="flex min-h-dvh">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-100 p-4 tablet:flex">
          <Link href="/" className="mb-6 self-start">
            <Wordmark height={28} />
          </Link>
          <nav className="flex flex-col gap-1">
            {MENUS.map(menu => (
              <Link
                key={menu.href}
                href={menu.href}
                className={cn(
                  "rounded-8 px-3 py-2 text-label-medium-14 text-gray-600 hover:bg-gray-50",
                  isPathActive(pathWithoutLocale, menu.href) &&
                    "bg-gray-100 text-black",
                )}
              >
                {t(menu.key)}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </RequireLogin>
  );
};

export default DashboardLayout;
