import { useCallback, useEffect, useState } from "react";

import { RaceDetail } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useRaceDetail(raceId: number) {
  const [race, setRace] = useState<RaceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRace = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getRaceDetail(raceId);

      if (response.data) {
        setRace(response.data);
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
    fetchRace();
  }, [fetchRace]);

  return { race, isLoading };
}
