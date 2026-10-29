"use client";

import { useState } from "react";

import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { BackButton } from "@/components/layout/nav-bar";
import { TabBar } from "@/components/layout/tab-bar";
import { RaceFilterChips } from "@/components/race/race-filter-chips";
import { RaceRow } from "@/components/race/race-row";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { RaceRegion, RaceSort } from "@/core/race/enums";
import { useRaces } from "@/hooks/agent-query/use-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

const RaceSearchPage = () => {
  const t = useTranslations("RaceSearch");
  const tCommon = useTranslations("Common");
  const [keyword, setKeyword] = useState("");
  const [sortType, setSortType] = useState<RaceSort>("RECOMMENDED");
  const [region, setRegion] = useState<RaceRegion | undefined>();
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { races, isLoading } = useRaces({
    keyword: debouncedKeyword || undefined,
    sortType,
    region,
  });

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
        {debouncedKeyword && (
          <p className="mb-2.5 text-body-regular-12 tabular-nums text-gray-500">
            {t("resultCount", {
              keyword: debouncedKeyword,
              count: races.length,
            })}
          </p>
        )}
        <RaceFilterChips
          sortType={sortType}
          region={region}
          onSortChange={setSortType}
          onRegionChange={setRegion}
        />
        <div className="mt-2">
          {races.map(race => (
            <RaceRow key={race.id} race={race} />
          ))}
        </div>
        {!isLoading && races.length === 0 && (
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
