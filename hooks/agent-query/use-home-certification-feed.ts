import { useCallback, useEffect, useState } from "react";

import { HomeCertificationFeed } from "@/core/challenge/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useInterestPreference } from "@/hooks/use-interest-preference";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useHomeCertificationFeed() {
  const { sessionKey } = useMyProfile();
  const { isReady, interestKeywords, runningPace } = useInterestPreference();
  const [feed, setFeed] = useState<HomeCertificationFeed | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeed = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getHomeFeed({
        interestKeywords,
        runningPace,
      });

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
  }, [interestKeywords, runningPace]);

  useEffect(() => {
    if (sessionKey && isReady) fetchFeed();
  }, [sessionKey, isReady, fetchFeed]);

  return { feed, isLoading };
}
