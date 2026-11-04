import { useCallback, useEffect, useState } from "react";

import { ChallengeSummary } from "@/core/challenge/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useChallenge(raceId: number) {
  const { sessionKey } = useMyProfile();
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null);

  const fetchChallenge = useCallback(async () => {
    try {
      const response = await ChallengeAgent.getChallenge(raceId);

      if (response.data) {
        setChallenge(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  }, [raceId]);

  useEffect(() => {
    if (sessionKey) fetchChallenge();
  }, [sessionKey, fetchChallenge]);

  return { challenge };
}
