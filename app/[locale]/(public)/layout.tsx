"use client";

import * as React from "react";

import Link from "next/link";
import { useRecoilValue } from "recoil";

import { LoadingFullPage } from "@/components/loading";
import { globalLoadingState } from "@/recoil/global";

/*
 * 클라이언트(일반 사용자) 화면 공통 레이아웃. 헤더/푸터는 프로젝트에 맞게 바꾼다.
 * 관리자 화면은 app/[locale]/dashboard 아래에 둔다.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const globalLoading = useRecoilValue(globalLoadingState);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-[var(--mobile-header-height)] items-center justify-between border-b border-gray-100 px-4 tablet:h-[var(--main-header-height)] tablet:px-8">
        <Link href="/" className="text-title-bold-18">
          clrew
        </Link>
        <nav className="flex items-center gap-4 text-label-medium-14 text-gray-600">
          <Link href="/dashboard">Dashboard</Link>
        </nav>
      </header>

      <main className="flex w-full flex-1 flex-col items-center">{children}</main>

      <footer className="border-t border-gray-100 px-4 py-6 text-center text-caption-regular-12 text-gray-400">
        clrew-front
      </footer>

      {globalLoading && <LoadingFullPage />}
    </div>
  );
}
