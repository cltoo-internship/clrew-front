import { useCallback, useEffect, useState } from "react";

import { MyCertification } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyCertifications(enabled: boolean) {
  const [certifications, setCertifications] = useState<MyCertification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCertifications = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getMyCertifications();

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
