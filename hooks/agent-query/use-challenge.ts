import { useCallback, useEffect, useState } from "react";

import { ChallengeSummary } from "@/core/challenge/legacy-types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useChallenge(raceId: number) {
  const { sessionKey } = useMyProfile();
  const [challenge, setChallenge] = useState<ChallengeSummary | null>(null);

  const fetchChallenge = useCallback(async () => {
    try {
      const response = await ChallengeMockAgent.getChallenge(raceId);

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
