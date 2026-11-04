import { useCallback, useEffect, useState } from "react";

import { MyCertification } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast, isNotFoundError } from "@/util/error-utils";

export function useMyCertification(certificationId: number, enabled: boolean) {
  const [certification, setCertification] = useState<MyCertification | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertification = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getMyCertification(certificationId);

      if (response.data) {
        setCertification(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      // 남의 인증도 서버가 404 로 응답한다. 화면의 없음 안내로 충분해 토스트를 띄우지 않는다
      if (!isNotFoundError(error)) handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [certificationId]);

  useEffect(() => {
    if (enabled) fetchCertification();
  }, [enabled, fetchCertification]);

  return { certification, isLoading };
}
