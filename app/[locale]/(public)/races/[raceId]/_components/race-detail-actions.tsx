"use client";

import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";

import { RaceRunnerCount } from "@/app/[locale]/(public)/races/[raceId]/_components/race-runner-count";
import { Button } from "@/components/ui/button";
import { RaceRegistrationStatusTypes } from "@/core/race/enums";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useMyRaceBookmark } from "@/hooks/agent-query/use-my-race-bookmark";
import { useRequireLogin } from "@/hooks/use-require-login";
import { cn } from "@/util/other-utils";

// 관심 러너 수는 관심 등록·해제에 따라 바뀌어서 버튼과 같은 useMyRaceBookmark 상태로 그린다
export const RaceDetailActions = ({ race }: { race: RaceDetail }) => {
  const t = useTranslations("RaceDetailActions");
  const tLogin = useTranslations("LoginSheet");
  const tStatus = useTranslations("Enums.RaceRegistrationStatus");
  const requireLogin = useRequireLogin(tLogin("reason"));
  const {
    isRaceBookmarkedByMe,
    bookmarkedMemberCount,
    isTogglingBookmark,
    toggleMyRaceBookmark,
  } = useMyRaceBookmark(race);
  const registrationClosed =
    race.registrationStatus === RaceRegistrationStatusTypes.CLOSED.value;

  const renderRegistrationButton = () => {
    if (race.appliedByMe) {
      return (
        <Button variant="ink" size="cta" disabled>
          {t("applied")}
        </Button>
      );
    }
    if (registrationClosed) {
      return (
        <Button variant="ink" size="cta" disabled>
          {tStatus(RaceRegistrationStatusTypes.CLOSED.value)}
        </Button>
      );
    }
    const { registrationUrl } = race;
    if (!registrationUrl) {
      return (
        <Button variant="ink" size="cta" disabled>
          {t("register")}
        </Button>
      );
    }
    // 비로그인이면 외부 접수 페이지 대신 로그인 안내를 먼저 띄워야 해서 링크가 아닌 버튼으로 연다
    return (
      <Button
        variant="ink"
        size="cta"
        onClick={() =>
          requireLogin(() =>
            window.open(registrationUrl, "_blank", "noopener,noreferrer"),
          )
        }
      >
        {t("register")}
      </Button>
    );
  };

  return (
    <div className="grid gap-3 px-5 pt-4">
      {/* 끝난 대회는 버튼 줄 전체를 그리지 않는다 */}
      {!isRaceEnded(race.startAt) && (
        <div className="flex gap-2">
          <Button
            variant="line"
            size="cta"
            aria-pressed={isRaceBookmarkedByMe}
            aria-label={t(isRaceBookmarkedByMe ? "bookmarked" : "bookmark")}
            disabled={isTogglingBookmark}
            onClick={() => requireLogin(toggleMyRaceBookmark)}
            className={cn(
              "w-[52px] shrink-0 px-0",
              isRaceBookmarkedByMe && "border-gray-950",
            )}
          >
            <Bookmark
              size={24}
              className={cn(isRaceBookmarkedByMe && "fill-gray-950")}
            />
          </Button>
          {renderRegistrationButton()}
        </div>
      )}
      <RaceRunnerCount
        bookmarkedCount={bookmarkedMemberCount}
        certifiedCount={race.certifiedMemberCount}
        ended={isRaceEnded(race.startAt)}
      />
    </div>
  );
};
