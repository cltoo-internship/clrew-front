"use client";

import * as React from "react";

import { useRecoilValue } from "recoil";

import GoogleAnalytics from "@/components/google-analytics";
import { LoginSheet } from "@/components/layout/login-sheet";
import MicrosoftClarity from "@/components/microsoft-clarity";
import { LoadingFullPage } from "@/components/loading";
import { useLoadMyProfile } from "@/hooks/agent-query/use-load-my-profile";
import { useAnalyticsUser } from "@/hooks/use-analytics-user";
import { globalLoadingState } from "@/recoil/global";

// 모바일 우선이라 넓은 화면에서도 480px 한 열로 둔다.
// 좌우 여백은 기기가 가리는 영역(가로로 눕힌 노치 등)만큼만 생기고, 세로 화면에서는 0 이다. 화면별 기본 좌우 여백은 각 화면의 px-5 다
const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  const globalLoading = useRecoilValue(globalLoadingState);
  useLoadMyProfile();
  useAnalyticsUser();

  return (
    <div className="min-h-dvh bg-gray-50 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-app flex-col bg-white text-gray-950">
        {children}
      </div>
      <LoginSheet />
      <GoogleAnalytics />
      <MicrosoftClarity />
      {globalLoading && <LoadingFullPage />}
    </div>
  );
};

export default PublicLayout;
