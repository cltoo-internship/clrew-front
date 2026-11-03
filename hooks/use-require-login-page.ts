import { useEffect } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { MemberRole } from "@/core/member/enums";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { getAuthPath, getPathWithQuery } from "@/util/redirect-util";

// 비로그인이면 로그인 화면으로 보낸다. role 을 주면 그 권한이 없는 로그인 회원은 홈으로 보낸다.
export function useRequireLoginPage(role?: MemberRole) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isLoaded, isLoggedIn, myProfile } = useMyProfile();
  const hasRole = !role || myProfile?.role === role;

  useEffect(() => {
    if (!isLoaded) return;
    if (!isLoggedIn) {
      router.replace(
        getAuthPath("/signin", getPathWithQuery(pathname, searchParams)),
      );
      return;
    }
    if (!hasRole) router.replace("/");
  }, [hasRole, isLoaded, isLoggedIn, pathname, router, searchParams]);

  return { isReady: isLoaded && isLoggedIn && hasRole };
}
