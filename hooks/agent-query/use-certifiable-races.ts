import { useCallback, useEffect, useState } from "react";

import { CertifiableWeek } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useCertifiableRaces(
  includeRaceId: number | null,
  enabled: boolean,
) {
  const [weeks, setWeeks] = useState<CertifiableWeek[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWeeks = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getCertifiableRaces({
        includeRaceId: includeRaceId ?? undefined,
      });

      if (response.data) {
        setWeeks(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [includeRaceId]);

  useEffect(() => {
    if (enabled) fetchWeeks();
  }, [enabled, fetchWeeks]);

  return { weeks, isLoading };
}
