"use client";

import { useState } from "react";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RaceFilterChips } from "@/components/race/race-filter-chips";
import { RaceRow } from "@/components/race/race-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { RaceRegion, RaceSort } from "@/core/race/enums";
import { useRaces } from "@/hooks/agent-query/use-races";

const HOME_RACE_COUNT = 3;

export const RaceListSection = () => {
  const t = useTranslations("RaceList");
  const [sortType, setSortType] = useState<RaceSort>("RECOMMENDED");
  const [region, setRegion] = useState<RaceRegion | undefined>();
  const { races, isLoading } = useRaces({
    sortType,
    region,
    size: HOME_RACE_COUNT,
  });

  return (
    <section className="px-5 pt-7">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-title-bold-18">{t("title")}</h2>
        <span className="text-body-regular-12 text-gray-500">
          {t("caption")}
        </span>
      </div>
      <RaceFilterChips
        sortType={sortType}
        region={region}
        onSortChange={setSortType}
        onRegionChange={setRegion}
      />

      <div className="mt-2">
        {isLoading && races.length === 0
          ? Array.from({ length: HOME_RACE_COUNT }, (_, i) => (
              <Skeleton key={i} className="my-2 h-20 bg-gray-100" />
            ))
          : races.map(race => <RaceRow key={race.id} race={race} />)}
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
        className="mt-3"
      >
        <Link href="/races/search">
          {t("more")} <ChevronRight size={16} />
        </Link>
      </Button>
    </section>
  );
};
