import { useCallback } from "react";

import { useSetRecoilState } from "recoil";

import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { loginSheetState } from "@/recoil/login-sheet";

export function useRequireLogin(reason: string) {
  const { isLoggedIn } = useMyProfile();
  const setLoginSheet = useSetRecoilState(loginSheetState);

  return useCallback(
    (action?: () => void) => {
      if (isLoggedIn) {
        action?.();
        return;
      }
      setLoginSheet({ open: true, reason });
    },
    [isLoggedIn, reason, setLoginSheet],
  );
}
