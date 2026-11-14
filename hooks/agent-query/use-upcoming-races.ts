import { useCallback, useEffect, useState } from "react";

import { RaceSearchParams, RaceSummary } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const RACE_PAGE_SIZE = 50;

export function useUpcomingRaces(
  {
    keyword,
    sort,
    interestKeywords,
    runningPace,
    openOnly,
    size = RACE_PAGE_SIZE,
  }: RaceSearchParams,
  enabled = true,
) {
  const [races, setRaces] = useState<RaceSummary[]>([]);
  const [totalRaceCount, setTotalRaceCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadUpcomingRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getUpcomingRaces({
        keyword,
        sort,
        interestKeywords,
        runningPace,
        openOnly,
        page: 0,
        size,
      });

      if (response.data) {
        setRaces(response.data.content);
        setTotalRaceCount(response.data.totalElements ?? 0);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, sort, interestKeywords, runningPace, openOnly, size]);

  useEffect(() => {
    if (enabled) loadUpcomingRaces();
  }, [enabled, loadUpcomingRaces]);

  return { races, totalRaceCount, isLoading };
}
