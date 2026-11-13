import { useEffect, useRef } from "react";

import { HomeType, trackEvent } from "@/util/analytics-util";

interface HomeViewState {
  isLoggedIn: boolean;
  challengeRaceCount: number;
  bookmarkedChallengeCount: number;
}

export const getHomeType = ({
  isLoggedIn,
  challengeRaceCount,
  bookmarkedChallengeCount,
}: HomeViewState): HomeType => {
  if (!isLoggedIn) return "H1";
  if (challengeRaceCount > 0) return "H2";
  if (bookmarkedChallengeCount > 0) return "H2-1";
  return "H2-2";
};

// 로그인 상태와 내 대회를 다 받은 뒤 홈 방문마다 한 번 보낸다
export function useTrackHomeView(isReady: boolean, state: HomeViewState) {
  const isTrackedRef = useRef(false);
  const type = getHomeType(state);

  useEffect(() => {
    if (!isReady || isTrackedRef.current) return;
    isTrackedRef.current = true;
    trackEvent("home_view", { type });
  }, [isReady, type]);
}
