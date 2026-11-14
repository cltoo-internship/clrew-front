"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RaceRow } from "@/components/race/race-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { isRegistrationOpen } from "@/core/race/utils";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useInterestPreference } from "@/hooks/use-interest-preference";

const HOME_RACE_COUNT = 3;

export const RaceListSection = () => {
  const t = useTranslations("RaceList");
  const { isReady, interestKeywords, runningPace } = useInterestPreference();
  const { races: upcomingRaces, isLoading } = useUpcomingRaces(
    { sort: "RECOMMENDED", interestKeywords, runningPace },
    isReady,
  );
  const races = upcomingRaces
    .filter(isRegistrationOpen)
    .slice(0, HOME_RACE_COUNT);

  return (
    <section className="px-5 pt-5">
      <div className="mb-1.5 flex items-baseline justify-between">
        <h2 className="text-title-bold-18">{t("title")}</h2>
        <span className="text-body-regular-12 text-gray-500">
          {t("caption")}
        </span>
      </div>
      <div className="mt-2">
        {isLoading && races.length === 0
          ? Array.from({ length: HOME_RACE_COUNT }, (_, i) => (
              <Skeleton key={i} className="my-2 h-20 bg-gray-100" />
            ))
          : races.map(race => (
              <RaceRow key={race.id} race={race} source="home" />
            ))}
      </div>

      {!isLoading && races.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}

      <Button
        asChild
        variant="line"
        size="md"
        fontSize="14_bold"
        className="mt-3 h-11 rounded-12"
      >
        <Link href="/races/search">
          {t("more")} <ChevronRight size={16} />
        </Link>
      </Button>
    </section>
  );
};
