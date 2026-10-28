"use client";

import { useState } from "react";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RaceRow } from "@/components/race/race-row";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  RaceRegion,
  RaceRegionTypes,
  RaceSort,
  RaceSortTypes,
} from "@/core/race/enums";
import { useRaces } from "@/hooks/agent-query/use-races";

const SORTS = Object.values(RaceSortTypes);
// undefined = 지역 전체
const REGION_OPTIONS = [
  undefined,
  ...Object.values(RaceRegionTypes).map(r => r.value),
];

export const RaceListSection = () => {
  const t = useTranslations("RaceList");
  const tCommon = useTranslations("Common");
  const tEnums = useTranslations("Enums");
  const [sortType, setSortType] = useState<RaceSort>("RECOMMENDED");
  const [region, setRegion] = useState<RaceRegion | undefined>();
  const [isRegionOpen, setIsRegionOpen] = useState(false);
  const { races, isLoading } = useRaces({ sortType, region });

  return (
    <section className="px-5 pb-2 pt-7">
      <h2 className="mb-3 text-title-bold-16">{t("title")}</h2>
      <Link
        href="/races/search"
        className="flex h-11 items-center gap-2 rounded-8 bg-gray-25 px-3.5 text-gray-400"
      >
        <Search size={18} className="text-gray-950" />
        <span className="text-body-regular-14">{t("searchEntry")}</span>
      </Link>

      <div className="scrollbar-hide flex gap-1.5 overflow-x-auto pb-1 pt-3">
        {SORTS.map(sort => (
          <Chip
            key={sort.value}
            selected={sortType === sort.value}
            onClick={() => setSortType(sort.value)}
          >
            {tEnums(`RaceSort.${sort.value}`)}
          </Chip>
        ))}
        <Chip
          variant="outline"
          selected={!!region}
          aria-expanded={isRegionOpen}
          onClick={() => setIsRegionOpen(open => !open)}
        >
          {region ? tEnums(`RaceRegion.${region}`) : t("region")}
          <ChevronDown size={14} strokeWidth={2.2} />
        </Chip>
      </div>

      {isRegionOpen && (
        <div className="flex flex-wrap gap-1.5 pb-0.5 pt-1.5">
          {REGION_OPTIONS.map(value => (
            <Chip
              key={value ?? "ALL"}
              variant="outline"
              selected={region === value}
              onClick={() => {
                setRegion(value);
                setIsRegionOpen(false);
              }}
            >
              {value ? tEnums(`RaceRegion.${value}`) : tCommon("all")}
            </Chip>
          ))}
        </div>
      )}

      {isLoading && races.length === 0
        ? Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="my-3 h-[76px] bg-gray-100" />
          ))
        : races.map(race => <RaceRow key={race.id} race={race} />)}

      {!isLoading && races.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}
    </section>
  );
};
