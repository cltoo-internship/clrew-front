import { useCallback, useEffect, useState } from "react";

import { MyCertifiedRaces } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const EMPTY_CERTIFIED_RACES: MyCertifiedRaces = {
  totalCertificationCount: 0,
  races: [],
};

export function useMyCertifiedRaces(enabled: boolean) {
  const [certifiedRaces, setCertifiedRaces] = useState(EMPTY_CERTIFIED_RACES);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertifiedRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getMyCertifiedRaces();

      if (response.data) {
        setCertifiedRaces(response.data);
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
    if (enabled) fetchCertifiedRaces();
  }, [enabled, fetchCertifiedRaces]);

  return { ...certifiedRaces, isLoading };
}
