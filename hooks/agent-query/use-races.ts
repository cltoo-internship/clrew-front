import { useCallback, useEffect, useState } from "react";

import { RaceSearchParams, RaceSummary } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const RACE_PAGE_SIZE = 50;

export function useRaces(
  { keyword, region, sortType, size = RACE_PAGE_SIZE }: RaceSearchParams,
  enabled = true,
) {
  const [races, setRaces] = useState<RaceSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getRaces({
        keyword,
        region,
        sortType,
        page: 0,
        size,
      });

      if (response.data) {
        setRaces(response.data.content);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, region, sortType, size]);

  useEffect(() => {
    if (enabled) fetchRaces();
  }, [enabled, fetchRaces]);

  return { races, isLoading };
}
