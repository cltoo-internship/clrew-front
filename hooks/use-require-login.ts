import { useCallback } from "react";

import { useSetRecoilState } from "recoil";

import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { loginSheetState } from "@/recoil/login-sheet";
import { LoginPromptTrigger, trackEvent } from "@/util/analytics-util";

export function useRequireLogin(reason: string) {
  const { isLoggedIn } = useMyProfile();
  const setLoginSheet = useSetRecoilState(loginSheetState);

  return useCallback(
    (action?: () => void, trigger?: LoginPromptTrigger) => {
      if (isLoggedIn) {
        action?.();
        return;
      }
      setLoginSheet({ open: true, reason, trigger });
      if (trigger) trackEvent("login_prompt_shown", { trigger });
    },
    [isLoggedIn, reason, setLoginSheet],
  );
}
