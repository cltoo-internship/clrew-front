import { useCallback, useEffect, useState } from "react";

import { MyChallengeRace } from "@/core/challenge/legacy-types";
import { MyBookmarkedRace } from "@/core/race/types";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useMyRaces() {
  const [challengeRaces, setChallengeRaces] = useState<MyChallengeRace[]>([]);
  const [bookmarkedRaces, setBookmarkedRaces] = useState<MyBookmarkedRace[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(true);

  const fetchMyRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const [challengeResponse, bookmarkResponse] = await Promise.all([
        ChallengeMockAgent.getMyChallengeRaces(),
        RaceAgent.getMyBookmarkedRaces(),
      ]);

      if (challengeResponse.data) {
        setChallengeRaces(challengeResponse.data);
      }

      if (bookmarkResponse.data) {
        setBookmarkedRaces(bookmarkResponse.data);
      }

      if (challengeResponse.error || bookmarkResponse.error) {
        handleApiErrorToast(challengeResponse.error ?? bookmarkResponse.error);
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

  // 챌린지에 참여 중인 대회는 챌린지 영역에만 보인다
  const challengeRaceIds = new Set(challengeRaces.map(({ raceId }) => raceId));

  return {
    challengeRaces,
    bookmarkedRaces: bookmarkedRaces.filter(
      ({ raceId }) => !challengeRaceIds.has(raceId),
    ),
    isLoading,
  };
}
