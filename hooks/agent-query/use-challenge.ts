import { useCallback, useEffect, useState } from "react";

import { ChallengeSummary } from "@/core/challenge/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// enabled 가 false 면 부르지 않는다. 이벤트 상세는 함께 달려요 탭에서만 챌린지를 쓴다
export function useChallenge(raceId: number, enabled = true) {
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
    if (sessionKey && enabled) fetchChallenge();
  }, [sessionKey, enabled, fetchChallenge]);

  return { challenge };
}
