import { useCallback, useEffect, useState } from "react";

import {
  BookmarkedRaceChallenge,
  MyChallengeRace,
} from "@/core/challenge/types";
import {
  findTodayCertificationId,
  getHomeCertifyButtonState,
} from "@/core/challenge/utils";
import { MyBookmarkedRace } from "@/core/race/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const MAX_BOOKMARKED_CHALLENGES = 3;

export function useMyRaces(enabled = true) {
  const [challengeRaces, setChallengeRaces] = useState<MyChallengeRace[]>([]);
  const [bookmarkedRaces, setBookmarkedRaces] = useState<MyBookmarkedRace[]>(
    [],
  );
  const [bookmarkedChallenges, setBookmarkedChallenges] = useState<
    BookmarkedRaceChallenge[]
  >([]);
  const [isLoading, setIsLoading] = useState(enabled);
  // 로그인 정보를 받아 enabled 가 켜진 첫 렌더부터 불러오는 중으로 둔다. 빈 목록을 다 불러온 것으로 읽지 않게 한다
  const [prevEnabled, setPrevEnabled] = useState(enabled);
  if (enabled !== prevEnabled) {
    setPrevEnabled(enabled);
    setIsLoading(enabled);
  }

  const fetchMyRaces = useCallback(async () => {
    try {
      setIsLoading(true);
      const [challengeResponse, bookmarkResponse, bookmarkedChallengeResponse] =
        await Promise.all([
          ChallengeAgent.getMyChallengeRaces(),
          RaceAgent.getMyBookmarkedRaces(),
          ChallengeAgent.getBookmarkedRaceChallenges(),
        ]);

      if (challengeResponse.data) {
        setChallengeRaces(challengeResponse.data);
      }

      if (bookmarkResponse.data) {
        setBookmarkedRaces(bookmarkResponse.data);
      }

      if (bookmarkedChallengeResponse.data) {
        setBookmarkedChallenges(bookmarkedChallengeResponse.data);
      }

      const error =
        challengeResponse.error ??
        bookmarkResponse.error ??
        bookmarkedChallengeResponse.error;
      if (error) {
        handleApiErrorToast(error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) fetchMyRaces();
  }, [enabled, fetchMyRaces]);

  // 챌린지에 참여 중인 대회는 챌린지 영역에만 보인다
  const challengeRaceIds = new Set(challengeRaces.map(({ raceId }) => raceId));

  return {
    challengeRaces,
    bookmarkedRaces: bookmarkedRaces.filter(
      ({ raceId }) => !challengeRaceIds.has(raceId),
    ),
    bookmarkedChallenges: bookmarkedChallenges
      .filter(({ raceId }) => !challengeRaceIds.has(raceId))
      .slice(0, MAX_BOOKMARKED_CHALLENGES),
    isLoading,
    certifyButtonState: getHomeCertifyButtonState(challengeRaces),
    todayCertificationId: findTodayCertificationId(challengeRaces),
  };
}
