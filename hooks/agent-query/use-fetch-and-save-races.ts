import { useState } from "react";

import { toast } from "sonner";

import { RaceFetchResponse } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 관리자 대회 가져오기. 진행 중에는 다시 요청하지 않는다 (백엔드도 겹치는 요청은 409 로 막는다)
export function useFetchAndSaveRaces(onFetched?: () => void) {
  const [isFetching, setIsFetching] = useState(false);
  const [result, setResult] = useState<RaceFetchResponse | null>(null);

  const fetchAndSaveRaces = async () => {
    if (isFetching) return;

    try {
      setIsFetching(true);
      const response = await RaceAgent.fetchAndSaveRaces();

      if (response.data) {
        setResult(response.data);
        toast(response.message);
        onFetched?.();
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsFetching(false);
    }
  };

  return { isFetching, result, fetchAndSaveRaces };
}
