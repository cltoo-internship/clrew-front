import { useCallback, useEffect, useState } from "react";

import { RaceChallengeListItem } from "@/core/challenge/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 커뮤니티 탭 함께 달려요(E5-2). 비회원도 받고, 로그인하면 참여 여부가 채워진다.
// 받기 전에는 null 이라 빈 목록과 구분한다
export function useRaceChallenges() {
  const { sessionKey } = useMyProfile();
  const [raceChallenges, setRaceChallenges] = useState<
    RaceChallengeListItem[] | null
  >(null);

  const fetchRaceChallenges = useCallback(async () => {
    try {
      const response = await ChallengeAgent.getRaceChallenges();

      if (response.data) {
        setRaceChallenges(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  }, []);

  useEffect(() => {
    if (sessionKey) fetchRaceChallenges();
  }, [sessionKey, fetchRaceChallenges]);

  return { raceChallenges };
}
