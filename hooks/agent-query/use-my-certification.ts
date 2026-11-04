import { useCallback, useEffect, useState } from "react";

import { MyCertification } from "@/core/challenge/legacy-types";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyCertification(certificationId: number, enabled: boolean) {
  const [certification, setCertification] = useState<MyCertification | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertification = useCallback(async () => {
    try {
      setIsLoading(true);
      const response =
        await ChallengeMockAgent.getMyCertification(certificationId);

      if (response.data) {
        setCertification(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [certificationId]);

  useEffect(() => {
    if (enabled) fetchCertification();
  }, [enabled, fetchCertification]);

  return { certification, isLoading };
}
