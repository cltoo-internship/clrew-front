import { useEffect } from "react";

import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { setAnalyticsUser } from "@/util/analytics-util";

// (public)/layout.tsx 에서 한 번 호출해 모든 이벤트의 user_id · is_logged_in 을 맞춘다
export function useAnalyticsUser() {
  const { myProfile } = useMyProfile();
  const userId = myProfile?.id ?? null;

  useEffect(() => {
    setAnalyticsUser(userId);
  }, [userId]);
}
