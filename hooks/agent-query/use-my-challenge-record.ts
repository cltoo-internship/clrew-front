import { useCallback, useEffect, useState } from "react";

import { MyChallengeRecord } from "@/core/challenge/legacy-types";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyChallengeRecord(raceId: number, enabled: boolean) {
  const [record, setRecord] = useState<MyChallengeRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRecord = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getMyChallengeRecord(raceId);

      if (response.data) {
        setRecord(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [raceId]);

  useEffect(() => {
    if (enabled) fetchRecord();
  }, [enabled, fetchRecord]);

  return { record, isLoading };
}
