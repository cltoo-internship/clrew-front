"use client";

import * as React from "react";

import { useRecoilValue } from "recoil";

import { LoginSheet } from "@/components/layout/login-sheet";
import { LoadingFullPage } from "@/components/loading";
import { useLoadMyProfile } from "@/hooks/agent-query/use-load-my-profile";
import { globalLoadingState } from "@/recoil/global";

/*
 * 클라이언트(러너) 화면 공통 레이아웃. 모바일 우선이라 태블릿 이상에서도 480px 한 열로 둔다.
 * 관리자 화면은 app/[locale]/dashboard 아래에 둔다.
 */
const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  const globalLoading = useRecoilValue(globalLoadingState);
  useLoadMyProfile();

  return (
    <div className="min-h-dvh bg-gray-50">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-white text-gray-950">
        {children}
      </div>
      <LoginSheet />
      {globalLoading && <LoadingFullPage />}
    </div>
  );
};

export default PublicLayout;
