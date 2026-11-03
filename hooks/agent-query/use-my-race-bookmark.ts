import { useEffect, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { RaceDetail } from "@/core/race/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 관심 이벤트 등록 상태와 관심 러너 수. 등록 여부는 내 관심 이벤트 목록으로 판단한다
export function useMyRaceBookmark(race: RaceDetail) {
  const t = useTranslations("RaceDetail");
  const { isLoggedIn } = useMyProfile();
  const [isRaceBookmarkedByMe, setIsRaceBookmarkedByMe] = useState(false);
  const [bookmarkedMemberCount, setBookmarkedMemberCount] = useState(
    race.bookmarkedMemberCount,
  );
  const [isTogglingBookmark, setIsTogglingBookmark] = useState(false);
  const [isMyBookmarksLoaded, setIsMyBookmarksLoaded] = useState(false);

  useEffect(() => {
    setBookmarkedMemberCount(race.bookmarkedMemberCount);
  }, [race.bookmarkedMemberCount]);

  useEffect(() => {
    setIsMyBookmarksLoaded(false);
    if (!isLoggedIn) {
      setIsRaceBookmarkedByMe(false);
      return;
    }

    RaceAgent.getMyBookmarkedRaces()
      .then(response => {
        if (response.data) {
          setIsRaceBookmarkedByMe(
            response.data.some(({ raceId }) => raceId === race.id),
          );
          setIsMyBookmarksLoaded(true);
        }
      })
      .catch(handleApiErrorToast);
  }, [isLoggedIn, race.id]);

  const toggleMyRaceBookmark = async () => {
    // 등록 여부를 모르는 채로 누르면 이미 등록된 대회를 또 등록해 관심 러너 수가 어긋난다
    if (isTogglingBookmark || !isMyBookmarksLoaded) return;
    const next = !isRaceBookmarkedByMe;

    try {
      setIsTogglingBookmark(true);
      const response = next
        ? await RaceAgent.bookmarkRace(race.id)
        : await RaceAgent.unbookmarkRace(race.id);

      if (response.statusFlag) {
        setIsRaceBookmarkedByMe(next);
        setBookmarkedMemberCount(count => count + (next ? 1 : -1));
        toast(t(next ? "raceBookmarked" : "raceUnbookmarked"));
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsTogglingBookmark(false);
    }
  };

  return {
    isRaceBookmarkedByMe,
    bookmarkedMemberCount,
    isTogglingBookmark,
    toggleMyRaceBookmark,
  };
}
