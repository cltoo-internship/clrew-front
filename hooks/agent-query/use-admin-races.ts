import { useCallback, useEffect, useState } from "react";

import { RaceSummary } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const ADMIN_RACE_PAGE_SIZE = 100;

// 관리자 대회 목록: 지난 대회까지 모두, 최근 대회부터
export function useAdminRaces(keyword?: string) {
  const [races, setRaces] = useState<RaceSummary[]>([]);
  const [totalRaceCount, setTotalRaceCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const loadRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getRacesForAdmin({
        keyword,
        page: 0,
        size: ADMIN_RACE_PAGE_SIZE,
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
  }, [keyword]);

  useEffect(() => {
    loadRaces();
  }, [loadRaces]);

  return { races, totalRaceCount, isLoading, reloadRaces: loadRaces };
}
