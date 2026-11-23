"use client";

import { Bookmark, ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";

import { RaceRunnerCount } from "@/app/[locale]/(public)/races/[raceId]/_components/race-runner-count";
import { Button } from "@/components/ui/button";
import { RaceRegistrationStatusTypes } from "@/core/race/enums";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useMyRaceBookmark } from "@/hooks/agent-query/use-my-race-bookmark";
import { useRequireLogin } from "@/hooks/use-require-login";
import { trackEvent } from "@/util/analytics-util";
import { cn } from "@/util/other-utils";

// 관심 러너 수는 관심 등록·해제에 따라 바뀌어서 버튼과 같은 useMyRaceBookmark 상태로 그린다
export const RaceDetailActions = ({ race }: { race: RaceDetail }) => {
  const t = useTranslations("RaceDetailActions");
  const tLogin = useTranslations("LoginSheet");
  const tStatus = useTranslations("Enums.RaceRegistrationStatus");
  const requireLogin = useRequireLogin(tLogin("reason"));
  const { isRaceBookmarkedByMe, bookmarkedMemberCount, toggleMyRaceBookmark } =
    useMyRaceBookmark(race);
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
          requireLogin(() => {
            trackEvent("apply_click", { event_id: race.id });
            window.open(registrationUrl, "_blank", "noopener,noreferrer");
          }, "apply")
        }
      >
        {t("register")}
        {/* 클투 접수 페이지가 새 창으로 열린다는 표시 */}
        <ExternalLink size={18} aria-hidden="true" />
      </Button>
    );
  };

  return (
    <div className="grid gap-4 px-5 pt-4">
      {/* 끝난 대회는 버튼 줄 전체를 그리지 않는다 */}
      {!isRaceEnded(race.startAt) && (
        <div className="flex gap-2">
          <Button
            variant="line"
            size="cta"
            aria-pressed={isRaceBookmarkedByMe}
            aria-label={t(isRaceBookmarkedByMe ? "bookmarked" : "bookmark")}
            // 누르면 바로 바뀌므로 요청 중에도 비활성(회색)으로 두지 않는다. 겹친 클릭은 useMyRaceBookmark 가 무시한다
            onClick={() => requireLogin(toggleMyRaceBookmark, "bookmark")}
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
        certifiedMembers={race.certifiedMembers}
        ended={isRaceEnded(race.startAt)}
      />
    </div>
  );
};
