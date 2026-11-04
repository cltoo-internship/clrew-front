import { useCallback, useEffect, useState } from "react";

import { MyCertification } from "@/core/challenge/legacy-types";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyCertifications(enabled: boolean) {
  const [certifications, setCertifications] = useState<MyCertification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeMockAgent.getMyCertifications();

      if (response.data) {
        setCertifications(response.data);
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
    if (enabled) fetchCertifications();
  }, [enabled, fetchCertifications]);

  return { certifications, isLoading };
}
