import { useCallback, useEffect, useState } from "react";

import { MyRaceCertifications } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast, isNotFoundError } from "@/util/error-utils";

export function useMyRaceCertifications(raceId: number, enabled: boolean) {
  const [record, setRecord] = useState<MyRaceCertifications | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRecord = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getMyRaceCertifications(raceId);

      if (response.data) {
        setRecord(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      // 이 대회에 내 인증이 없으면 404 다. 화면의 없음 안내로 충분해 토스트를 띄우지 않는다
      if (!isNotFoundError(error)) handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [raceId]);

  useEffect(() => {
    if (enabled) fetchRecord();
  }, [enabled, fetchRecord]);

  return { record, isLoading };
}
