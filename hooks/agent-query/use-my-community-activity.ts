import { useCallback, useEffect, useState } from "react";

import { MyCommunityActivity } from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyCommunityActivity(enabled: boolean) {
  const [activity, setActivity] = useState<MyCommunityActivity | null>(null);

  const fetchActivity = useCallback(async () => {
    try {
      const response = await CommunityAgent.getMyActivity();

      if (response.data) {
        setActivity(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  }, []);

  useEffect(() => {
    if (enabled) fetchActivity();
  }, [enabled, fetchActivity]);

  return { activity };
}
