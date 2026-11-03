import { useCallback, useEffect, useState } from "react";

import { MyChallengeRace } from "@/core/challenge/types";
import { MyRaceInterest } from "@/core/race/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyRaces() {
  const [challengeRaces, setChallengeRaces] = useState<MyChallengeRace[]>([]);
  const [interestRaces, setInterestRaces] = useState<MyRaceInterest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchMyRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const [challengeResponse, interestResponse] = await Promise.all([
        ChallengeAgent.getMyChallengeRaces(),
        RaceAgent.getMyRaceInterests(),
      ]);

      if (challengeResponse.data) {
        setChallengeRaces(challengeResponse.data);
      }

      if (interestResponse.data) {
        setInterestRaces(interestResponse.data);
      }

      if (challengeResponse.error || interestResponse.error) {
        handleApiErrorToast(challengeResponse.error ?? interestResponse.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyRaces();
  }, [fetchMyRaces]);

  return { challengeRaces, interestRaces, isLoading };
}
