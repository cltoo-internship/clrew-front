import { useCallback, useEffect, useState } from "react";

import { MyBookmarkedRace } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyBookmarkedRaces(enabled: boolean) {
  const [races, setRaces] = useState<MyBookmarkedRace[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookmarkedRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getMyBookmarkedRaces();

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
    if (enabled) fetchBookmarkedRaces();
  }, [enabled, fetchBookmarkedRaces]);

  return { races, isLoading };
}
