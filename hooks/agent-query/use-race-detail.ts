import { useCallback, useEffect, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { RaceDetail } from "@/core/race/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useRaceDetail(raceId: number) {
  const t = useTranslations("RaceDetail");
  const { sessionKey } = useMyProfile();
  const [race, setRace] = useState<RaceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRace = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await RaceAgent.getRace(raceId);

      if (response.data) {
        setRace(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [raceId]);

  useEffect(() => {
    if (sessionKey) fetchRace();
  }, [sessionKey, fetchRace]);

  const toggleInterest = async () => {
    if (!race) return;
    const interested = !race.interestedByMe;

    try {
      const response = interested
        ? await RaceAgent.addInterest(raceId)
        : await RaceAgent.removeInterest(raceId);

      if (response.statusFlag) {
        setRace({
          ...race,
          interestedByMe: interested,
          interestCount: race.interestCount + (interested ? 1 : -1),
        });
        toast(t(interested ? "interestAdded" : "interestRemoved"));
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  return { race, isLoading, toggleInterest };
}
