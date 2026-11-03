"use client";

import { Bookmark } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { RaceRegistrationStatusTypes } from "@/core/race/enums";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useMyRaceBookmark } from "@/hooks/agent-query/use-my-race-bookmark";
import { useRequireLogin } from "@/hooks/use-require-login";
import { cn } from "@/util/other-utils";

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
  const ended = isRaceEnded(race.startAt);
  const registrationClosed =
    race.registrationStatus === RaceRegistrationStatusTypes.CLOSED.value;

  const renderRegistrationButton = () => {
    if (ended) {
      return (
        <Button variant="ink" size="md" disabled>
          {t("ended")}
        </Button>
      );
    }
    if (registrationClosed) {
      return (
        <Button variant="ink" size="md" disabled>
          {tStatus(RaceRegistrationStatusTypes.CLOSED.value)}
        </Button>
      );
    }
    if (!race.registrationUrl) {
      return (
        <Button variant="ink" size="md" disabled>
          {t("register")}
        </Button>
      );
    }
    return (
      <Button asChild variant="ink" size="md">
        <a
          href={race.registrationUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("register")}
        </a>
      </Button>
    );
  };

  return (
    <div className="px-5 pt-4">
      <div className="flex gap-2">
        <Button
          variant="line"
          size="md"
          aria-pressed={isRaceBookmarkedByMe}
          aria-label={t(isRaceBookmarkedByMe ? "bookmarked" : "bookmark")}
          disabled={isTogglingBookmark}
          onClick={() => requireLogin(toggleMyRaceBookmark)}
          className="w-12 shrink-0 px-0"
        >
          <Bookmark
            size={20}
            className={cn(isRaceBookmarkedByMe && "fill-gray-950")}
          />
        </Button>
        {renderRegistrationButton()}
      </div>
      <p className="mt-3 text-body-regular-12 tabular-nums text-gray-500">
        {t("bookmarkedMemberCount", { count: bookmarkedMemberCount })}
      </p>
    </div>
  );
};
