import { useCallback, useEffect, useState } from "react";

import { CertifiableRace } from "@/core/challenge/legacy-types";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useCertifiableRaces(
  includeRaceId: number | null,
  enabled: boolean,
) {
  const [races, setRaces] = useState<CertifiableRace[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getCertifiableRaces({
        includeRaceId: includeRaceId ?? undefined,
      });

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
  }, [includeRaceId]);

  useEffect(() => {
    if (enabled) fetchRaces();
  }, [enabled, fetchRaces]);

  return { races, isLoading };
}
