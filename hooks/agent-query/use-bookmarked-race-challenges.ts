import { useCallback, useEffect, useState } from "react";

import { BookmarkedRaceChallenge } from "@/core/challenge/types";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 커뮤니티 탭 함께 달려요(E5-2). 로그인 API 라 비로그인(enabled=false)이면 부르지 않는다.
// 받기 전에는 null 이라 빈 목록과 구분한다
export function useBookmarkedRaceChallenges(enabled: boolean) {
  const [bookmarkedRaceChallenges, setBookmarkedRaceChallenges] = useState<
    BookmarkedRaceChallenge[] | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBookmarkedRaceChallenges = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await ChallengeAgent.getBookmarkedRaceChallenges();

      if (response.data) {
        setBookmarkedRaceChallenges(response.data);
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
    if (enabled) fetchBookmarkedRaceChallenges();
  }, [enabled, fetchBookmarkedRaceChallenges]);

  return { bookmarkedRaceChallenges, isLoading };
}
