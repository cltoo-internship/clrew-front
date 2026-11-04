import { useCallback, useEffect, useState } from "react";

import { MyChallengeHistoryRace } from "@/core/challenge/legacy-types";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyChallengeHistory(enabled: boolean) {
  const [races, setRaces] = useState<MyChallengeHistoryRace[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getMyChallengeHistory();

      if (response.data) {
        setRaces(response.data);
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
    if (enabled) fetchHistory();
  }, [enabled, fetchHistory]);

  return { races, isLoading };
}
