import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { RaceDetail } from "@/core/race/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { trackEvent } from "@/util/analytics-util";
import { handleApiErrorToast } from "@/util/error-utils";

// 관심 이벤트 등록 상태와 관심 러너 수. 등록 여부는 대회 상세 응답의 bookmarkedByMe 로 시작한다.
// 누르는 즉시 아이콘과 관심 러너 수를 바꾸고(낙관적 반영), 서버가 거절하면 되돌린다
export function useMyRaceBookmark(race: RaceDetail) {
  const t = useTranslations("RaceDetail");
  const { isLoggedIn } = useMyProfile();
  const [isRaceBookmarkedByMe, setIsRaceBookmarkedByMe] = useState(
    race.bookmarkedByMe,
  );
  const [bookmarkedMemberCount, setBookmarkedMemberCount] = useState(
    race.bookmarkedMemberCount,
  );
  const isTogglingRef = useRef(false);

  // 로그인·로그아웃으로 상세를 다시 받으면 서버 값으로 맞춘다 (useRaceDetail)
  useEffect(() => {
    setIsRaceBookmarkedByMe(race.bookmarkedByMe);
    setBookmarkedMemberCount(race.bookmarkedMemberCount);
  }, [race.bookmarkedByMe, race.bookmarkedMemberCount]);

  const toggleMyRaceBookmark = async () => {
    // 응답 전에 또 누르면 1번 요청(등록)의 결과를 모르는 채로 2번 요청(해제)이 겹친다.
    // 1번이 실패해 되돌리면 2번의 낙관적 반영까지 엉켜 관심 러너 수가 어긋나므로 응답이 올 때까지 무시한다
    if (isTogglingRef.current) return;
    const next = !isRaceBookmarkedByMe;
    const delta = next ? 1 : -1;
    const rollback = () => {
      setIsRaceBookmarkedByMe(!next);
      setBookmarkedMemberCount(count => count - delta);
    };

    isTogglingRef.current = true;
    setIsRaceBookmarkedByMe(next);
    setBookmarkedMemberCount(count => count + delta);

    try {
      const response = next
        ? await RaceAgent.bookmarkRace(race.id)
        : await RaceAgent.unbookmarkRace(race.id);

      if (response.statusFlag) {
        trackEvent(next ? "join_challenge" : "leave_challenge", {
          race_id: race.id,
        });
        trackEvent("bookmark_toggle", { event_id: race.id, on: next });
        toast(t(next ? "raceBookmarked" : "raceUnbookmarked"));
      } else {
        rollback();
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      rollback();
      handleApiErrorToast(error);
    } finally {
      isTogglingRef.current = false;
    }
  };

  return {
    // 로그아웃한 뒤 상세를 다시 받기 전에도 등록 상태로 보이지 않게 한다
    isRaceBookmarkedByMe: isLoggedIn && isRaceBookmarkedByMe,
    bookmarkedMemberCount,
    toggleMyRaceBookmark,
  };
}
