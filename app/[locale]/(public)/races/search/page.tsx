"use client";

import { useState } from "react";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { BackButton } from "@/components/layout/nav-bar";
import { TabBar } from "@/components/layout/tab-bar";
import { RaceRow } from "@/components/race/race-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { RaceSort, RaceSortTypes } from "@/core/race/enums";
import { isRegistrationOpen } from "@/core/race/utils";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const RaceSearchPage = () => {
  const t = useTranslations("RaceSearch");
  const tCommon = useTranslations("Common");
  const [keyword, setKeyword] = useState("");
  const [isOpenOnly, setIsOpenOnly] = useState(false);
  const [sort, setSort] = useState<RaceSort>("RECOMMENDED");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { races, totalRaceCount, isLoading } = useUpcomingRaces({
    keyword: debouncedKeyword || undefined,
    sort,
  });
  const visibleRaces = isOpenOnly ? races.filter(isRegistrationOpen) : races;

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-1 bg-white py-1.5 pl-1 pr-5">
        <BackButton />
        <Input
          variant="filled"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          aria-label={t("inputLabel")}
          placeholder={t("placeholder")}
          containerClassName="min-w-0 flex-1"
          className="h-11"
          leftElement={<Search size={18} className="text-gray-400" />}
          rightElement={
            keyword && (
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={tCommon("clear")}
                onClick={() => setKeyword("")}
                className="text-gray-400"
              >
                <X size={16} strokeWidth={2.4} />
              </Button>
            )
          }
        />
      </header>

      <main className="flex-1 px-5 pb-8 pt-3">
        <label className="flex w-fit items-center gap-2 py-1">
          <Checkbox
            checked={isOpenOnly}
            onChange={e => setIsOpenOnly(e.target.checked)}
          />
          <span className="text-body-regular-14">{t("openOnly")}</span>
        </label>
        {debouncedKeyword && (
          <p className="mb-2.5 text-body-regular-12 tabular-nums text-gray-500">
            {t("resultCount", {
              keyword: debouncedKeyword,
              count: isOpenOnly ? visibleRaces.length : totalRaceCount,
            })}
          </p>
        )}
        <div role="radiogroup" className="mt-2 flex gap-2">
          {(Object.keys(RaceSortTypes) as RaceSort[]).map(value => (
            <Chip
              key={value}
              role="radio"
              aria-checked={sort === value}
              variant="outline"
              size="xs"
              selected={sort === value}
              onClick={() => setSort(value)}
            >
              {t(`sort.${value}`)}
            </Chip>
          ))}
        </div>
        <div className="mt-2">
          {visibleRaces.map(race => (
            <RaceRow key={race.id} race={race} />
          ))}
        </div>
        {!isLoading && visibleRaces.length === 0 && (
          <EmptyState
            title={t("emptyTitle")}
            description={t("emptyDescription")}
          />
        )}
      </main>
      <TabBar active="home" />
    </>
  );
};

export default RaceSearchPage;
