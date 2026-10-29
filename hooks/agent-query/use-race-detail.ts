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

      // 홈 목록 포함 여부(joinedByMe)는 인증 여부와 엮여 있어 서버 값으로 다시 받는다
      if (response.statusFlag) {
        toast(t(interested ? "interestAdded" : "interestRemoved"));
        await fetchRace();
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  const leaveRace = async () => {
    try {
      const response = await RaceAgent.leaveRace(raceId);

      if (response.statusFlag) {
        toast(t("left"));
        await fetchRace();
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  return { race, isLoading, toggleInterest, leaveRace };
}
