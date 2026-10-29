"use client";

import { useState } from "react";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Chip } from "@/components/ui/chip";
import {
  RaceRegion,
  RaceRegionTypes,
  RaceSort,
  RaceSortTypes,
} from "@/core/race/enums";

const SORTS = Object.values(RaceSortTypes);
const REGION_OPTIONS = [
  undefined,
  ...Object.values(RaceRegionTypes).map(r => r.value),
];

interface RaceFilterChipsProps {
  sortType: RaceSort;
  region: RaceRegion | undefined;
  onSortChange: (sortType: RaceSort) => void;
  onRegionChange: (region: RaceRegion | undefined) => void;
}

export const RaceFilterChips = ({
  sortType,
  region,
  onSortChange,
  onRegionChange,
}: RaceFilterChipsProps) => {
  const t = useTranslations("RaceFilter");
  const tCommon = useTranslations("Common");
  const tEnums = useTranslations("Enums");
  const [isRegionOpen, setIsRegionOpen] = useState(false);

  return (
    <>
      <div className="scrollbar-hide flex gap-1.5 overflow-x-auto pb-1">
        {SORTS.map(sort => (
          <Chip
            key={sort.value}
            selected={sortType === sort.value}
            onClick={() => onSortChange(sort.value)}
          >
            {tEnums(`RaceSort.${sort.value}`)}
          </Chip>
        ))}
        <Chip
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
                onRegionChange(value);
                setIsRegionOpen(false);
              }}
            >
              {value ? tEnums(`RaceRegion.${value}`) : tCommon("all")}
            </Chip>
          ))}
        </div>
      )}
    </>
  );
};
