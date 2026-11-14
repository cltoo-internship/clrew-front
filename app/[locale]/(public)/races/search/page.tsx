"use client";

import { useState } from "react";

import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BackButton } from "@/components/layout/nav-bar";
import { TabBar } from "@/components/layout/tab-bar";
import { RaceRow } from "@/components/race/race-row";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { useMyBookmarkedRaces } from "@/hooks/agent-query/use-my-bookmarked-races";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useTrackRaceSearch } from "@/hooks/use-track-race-search";

// 관심 칩은 로그인했을 때만 보인다 (H3)
const RACE_FILTERS = ["ALL", "BOOKMARKED"] as const;
type RaceFilter = (typeof RACE_FILTERS)[number];

// 마이(M1) [관심 이벤트 ›] 는 ?filter=BOOKMARKED 로 관심 칩이 선택된 채 연다
const toRaceFilter = (value: string | null): RaceFilter =>
  value === "BOOKMARKED" ? "BOOKMARKED" : "ALL";
const SORT = "RECOMMENDED";

const RaceSearchPage = () => {
  const t = useTranslations("RaceSearch");
  const tCommon = useTranslations("Common");
  const [keyword, setKeyword] = useState("");
  const initialFilter = toRaceFilter(useSearchParams().get("filter"));
  const [filter, setFilter] = useState<RaceFilter>(initialFilter);
  const { isLoggedIn } = useMyProfile();
  const bookmarkedRaces = useMyBookmarkedRaces(isLoggedIn);
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { races, totalRaceCount, isLoading } = useUpcomingRaces({
    keyword: debouncedKeyword || undefined,
    sort: SORT,
    // 검색 결과는 접수 마감 · 오픈 예정 대회도 함께 보여 준다 (H3)
    openOnly: false,
  });
  // 관심 대회 목록 API 에는 카드 정보가 없어 검색 결과(첫 페이지)에서 관심 대회만 고른다
  const bookmarkedRaceIds = new Set(
    bookmarkedRaces.races.map(({ raceId }) => raceId),
  );
  const isBookmarkedOnly = isLoggedIn && filter === "BOOKMARKED";
  const visibleRaces = isBookmarkedOnly
    ? races.filter(({ id }) => bookmarkedRaceIds.has(id))
    : races;
  useTrackRaceSearch({
    query: debouncedKeyword,
    sort: SORT,
    resultCount: totalRaceCount,
    isLoading,
  });

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center gap-1 bg-white py-1.5 pl-1 pr-5">
        <BackButton />
        <Input
          variant="filled"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          autoFocus={initialFilter === "ALL"}
          aria-label={t("inputLabel")}
          placeholder={t("placeholder")}
          containerClassName="min-w-0 flex-1"
          className="h-11 rounded-12 text-body-regular-14 focus:ring-0"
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
        <div role="radiogroup" className="flex gap-2">
          {RACE_FILTERS.filter(value => value === "ALL" || isLoggedIn).map(
            value => (
              <Chip
                key={value}
                role="radio"
                aria-checked={filter === value}
                variant="soft"
                size={null}
                selected={filter === value}
                onClick={() => setFilter(value)}
                className="h-[34px] px-3.5"
              >
                {t(`filter.${value}`)}
              </Chip>
            ),
          )}
        </div>
        {debouncedKeyword && (
          <p className="mt-3 text-body-regular-12 tabular-nums text-gray-500">
            {t("resultCount", {
              keyword: debouncedKeyword,
              count: isBookmarkedOnly ? visibleRaces.length : totalRaceCount,
            })}
          </p>
        )}
        <div className="mt-2">
          {visibleRaces.map(race => (
            <RaceRow key={race.id} race={race} source="search" />
          ))}
        </div>
        {!isLoading &&
          !(isBookmarkedOnly && bookmarkedRaces.isLoading) &&
          visibleRaces.length === 0 && (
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
