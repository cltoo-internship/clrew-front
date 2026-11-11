import { useCallback, useEffect, useRef, useState } from "react";

import { RaceDetail } from "@/core/race/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useRaceDetail(raceId: number) {
  const { sessionKey } = useMyProfile();
  const [race, setRace] = useState<RaceDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const latestRequestRef = useRef(0);
  const previousSessionKeyRef = useRef(sessionKey);

  const fetchRace = useCallback(async () => {
    latestRequestRef.current += 1;
    const requestId = latestRequestRef.current;
    // 다시 받는 사이 앞선 요청의 응답이 늦게 오면 버린다
    const isLatest = () => requestId === latestRequestRef.current;

    try {
      const response = await RaceAgent.getRaceDetail(raceId);
      if (!isLatest()) return;

      if (response.data) {
        setRace(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      if (isLatest()) handleApiErrorToast(error);
    } finally {
      if (isLatest()) setIsLoading(false);
    }
  }, [raceId]);

  useEffect(() => {
    setIsLoading(true);
    fetchRace();
  }, [fetchRace]);

  // bookmarkedByMe · appliedByMe 는 회원마다 달라서 이 화면에서 로그인·로그아웃하면 다시 받는다.
  // 다른 "…ByMe" 훅처럼 sessionKey 를 기다렸다 부르지 않는 건 대회 상세가 화면 전체를 그려서
  // 프로필 확인이 끝날 때까지 첫 화면이 늦어지기 때문이다. 첫 요청도 쿠키의 토큰을 실어 보내 같은 값을 받는다.
  // 다시 받는 동안에는 로딩으로 돌리지 않아 화면이 깜빡이지 않는다
  useEffect(() => {
    const previous = previousSessionKeyRef.current;
    previousSessionKeyRef.current = sessionKey;
    if (previous && sessionKey && previous !== sessionKey) fetchRace();
  }, [sessionKey, fetchRace]);

  return { race, isLoading };
}
