"use client";

import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useMyRaceBookmark } from "@/hooks/agent-query/use-my-race-bookmark";
import { useRequireLogin } from "@/hooks/use-require-login";
import { cn } from "@/util/other-utils";

// 참가 신청 링크가 아직 없어서, 진행 중인 대회는 관심 이벤트 버튼만 넓게 둔다
export const RaceDetailActions = ({ race }: { race: RaceDetail }) => {
  const t = useTranslations("RaceDetailActions");
  const tLogin = useTranslations("LoginSheet");
  const requireLogin = useRequireLogin(tLogin("reason"));
  const {
    isRaceBookmarkedByMe,
    bookmarkedMemberCount,
    isTogglingBookmark,
    toggleMyRaceBookmark,
  } = useMyRaceBookmark(race);
  const ended = isRaceEnded(race.startAt);

  return (
    <div className="px-5 pt-4">
      <div className="flex gap-2">
        <Button
          variant="line"
          size="md"
          aria-pressed={isRaceBookmarkedByMe}
          aria-label={
            ended
              ? t(isRaceBookmarkedByMe ? "bookmarked" : "bookmark")
              : undefined
          }
          disabled={isTogglingBookmark}
          onClick={() => requireLogin(toggleMyRaceBookmark)}
          className={cn(ended && "w-12 shrink-0 px-0")}
        >
          <Bookmark
            size={20}
            className={cn(isRaceBookmarkedByMe && "fill-gray-950")}
          />
          {!ended && t(isRaceBookmarkedByMe ? "bookmarked" : "bookmark")}
        </Button>
        {ended && (
          <Button variant="ink" size="md" disabled>
            {t("ended")}
          </Button>
        )}
      </div>
      <p className="mt-3 text-body-regular-12 tabular-nums text-gray-500">
        {t("bookmarkedMemberCount", { count: bookmarkedMemberCount })}
      </p>
    </div>
  );
};
