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

// 모바일 우선이라 넓은 화면에서도 480px 한 열로 둔다
const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  const globalLoading = useRecoilValue(globalLoadingState);
  useLoadMyProfile();
  useAnalyticsUser();

  return (
    <div className="min-h-dvh bg-gray-50">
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
