import { useEffect } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { getAuthPath, getPathWithQuery } from "@/util/redirect-util";

export function useRequireLoginPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isLoaded, isLoggedIn } = useMyProfile();

  useEffect(() => {
    if (!isLoaded || isLoggedIn) return;
    router.replace(
      getAuthPath("/signin", getPathWithQuery(pathname, searchParams)),
    );
  }, [isLoaded, isLoggedIn, pathname, router, searchParams]);

  return { isReady: isLoaded && isLoggedIn };
}
