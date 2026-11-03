"use client";

import * as React from "react";

import { LoadingFullPage } from "@/components/loading";
import { MemberRole } from "@/core/member/enums";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";

/*
 * 로그인(과 role)을 확인한 뒤에만 children 을 그린다. 확인 전이거나 이동 중이면 로딩을 보여준다.
 * 사용 예: <RequireLogin role="ADMIN">{children}</RequireLogin>
 * 내 프로필을 불러오는 useLoadMyProfile 은 상위 layout 에서 호출해야 한다.
 */
export const RequireLogin = ({
  role,
  children,
}: {
  role?: MemberRole;
  children: React.ReactNode;
}) => {
  const { isReady } = useRequireLoginPage(role);
  return isReady ? children : <LoadingFullPage />;
};
