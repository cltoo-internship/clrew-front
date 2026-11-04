import { useCallback, useEffect, useState } from "react";

import { HomeCertificationFeed } from "@/core/challenge/legacy-types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useHomeCertificationFeed() {
  const { sessionKey } = useMyProfile();
  const [feed, setFeed] = useState<HomeCertificationFeed | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeed = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getHomeFeed();

      if (response.data) {
        setFeed(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionKey) fetchFeed();
  }, [sessionKey, fetchFeed]);

  return { feed, isLoading };
}
