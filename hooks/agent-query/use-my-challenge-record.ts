import { useCallback, useEffect, useState } from "react";

import { MyChallengeRecord } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyChallengeRecord(raceId: number, enabled: boolean) {
  const [record, setRecord] = useState<MyChallengeRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRecord = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getMyChallengeRecord(raceId);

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
