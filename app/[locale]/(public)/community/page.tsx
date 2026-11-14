"use client";

import { useState } from "react";

import { Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CommunityFilterBar } from "@/app/[locale]/(public)/community/_components/community-filter-bar";
import { CommunityInfoFeed } from "@/app/[locale]/(public)/community/_components/community-info-feed";
import { CommunityRunList } from "@/app/[locale]/(public)/community/_components/community-run-list";
import {
  CommunityScopeOption,
  CommunityScopeSheet,
} from "@/app/[locale]/(public)/community/_components/community-scope-sheet";
import { CommunityWriteSheet } from "@/app/[locale]/(public)/community/_components/community-write-sheet";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { CommunityScope } from "@/core/community/types";
import {
  getDefaultInfoScope,
  isSameScope,
  resolveScope,
} from "@/core/community/utils";
import { RaceSortTypes } from "@/core/race/enums";
import { RaceSearchParams } from "@/core/race/types";
import { isReviewOpen, sortRacesUpcomingFirst } from "@/core/race/utils";
import { useMyBookmarkedRaces } from "@/hooks/agent-query/use-my-bookmarked-races";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRaceChallenges } from "@/hooks/agent-query/use-race-challenges";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useCommunityFeed } from "@/hooks/use-community-feed";
import { useCommunityFilters } from "@/hooks/use-community-filters";
import {
  toAnalyticsCategory,
  toAnalyticsScope,
  useCommunityTabViewTracking,
} from "@/hooks/use-community-tab-view-tracking";
import { useRequireLogin } from "@/hooks/use-require-login";
import { PostCreateEntry, trackEvent } from "@/util/analytics-util";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

type CommunityTab = "info" | "run";

// 범위 시트에 개별 이벤트로 올리는 대회 (관심 이벤트 · 다가오는 대회 · 챌린지 대회)
interface ScopeRace {
  raceId: number;
  name: string;
  startAt: string;
}

const ALL_SCOPE: CommunityScope = { kind: "ALL" };

// 시트의 개별 이벤트는 D-day 가까운 순이다(E5-5)
const UPCOMING_RACES_PARAMS: RaceSearchParams = {
  sort: RaceSortTypes.DDAY.value,
};

const toRaceOption = ({
  raceId,
  name,
  startAt,
}: ScopeRace): CommunityScopeOption => ({
  scope: { kind: "RACE", raceId },
  label: name,
  startAt,
});

// 하단 [커뮤니티] 탭(E5). 이벤트 범위와 말머리로 정보 나눠요 글과 함께 달려요 챌린지를 둘러본다
const CommunityPage = () => {
  const t = useTranslations("CommunityHome");
  const tLogin = useTranslations("LoginSheet");
  const router = useRouter();
  const pathname = usePathname();
  const tab: CommunityTab =
    useSearchParams().get("tab") === "run" ? "run" : "info";
  const { isLoaded, isLoggedIn } = useMyProfile();
  const requireLogin = useRequireLogin(tLogin("reason"));
  const { filters, updateFilters } = useCommunityFilters();
  const [isScopeSheetOpen, setIsScopeSheetOpen] = useState(false);
  const [isWriteSheetOpen, setIsWriteSheetOpen] = useState(false);

  const { raceChallenges } = useRaceChallenges();
  const { races: myBookmarkedRaces, isLoading: isBookmarkedRacesLoading } =
    useMyBookmarkedRaces(isLoggedIn);

  const sortedBookmarkedRaces = sortRacesUpcomingFirst(myBookmarkedRaces);
  const hasBookmarks = isLoggedIn && sortedBookmarkedRaces.length > 0;
  const isBookmarksReady =
    isLoaded && (!isLoggedIn || !isBookmarkedRacesLoading);

  // 관심 이벤트가 없으면(비로그인 포함) 범위 시트에 [전체 이벤트] 하나만 남아 칩이 쓸모없어진다.
  // 그때는 다가오는 대회를 D-day 순으로 받아 개별 이벤트로 고를 수 있게 한다
  const needsUpcomingRaces = isBookmarksReady && !hasBookmarks;
  const { races: upcomingRaces, isLoading: isUpcomingRacesLoading } =
    useUpcomingRaces(UPCOMING_RACES_PARAMS, needsUpcomingRaces);
  // 다가오는 대회는 정보 나눠요 범위에만 쓰므로 함께 달려요는 기다리지 않는다
  const isReady =
    isBookmarksReady &&
    (tab === "run" || !needsUpcomingRaces || !isUpcomingRacesLoading);

  const infoRaces: ScopeRace[] = hasBookmarks
    ? sortedBookmarkedRaces
    : upcomingRaces.map(({ id, name, startAt }) => ({
        raceId: id,
        name,
        startAt,
      }));

  const participatingChallenges = (raceChallenges ?? []).filter(
    ({ participating }) => participating,
  );
  // 참여 중인 챌린지가 없으면 이번 주 챌린지가 열린 대회 전체를 고를 수 있게 한다.
  // 함께 달려요 목록(CommunityRunList)이 currentWeek 가 있는 대회만 그리므로 같은 기준으로 거른다
  const runRaces: ScopeRace[] =
    participatingChallenges.length > 0
      ? participatingChallenges
      : (raceChallenges ?? []).filter(({ currentWeek }) => currentWeek);

  const infoOptions: CommunityScopeOption[] = [
    { scope: ALL_SCOPE, label: t("scopeAll") },
    ...(hasBookmarks
      ? [
          {
            scope: { kind: "BOOKMARKED" } as const,
            label: t("scopeBookmarked"),
          },
        ]
      : []),
    ...infoRaces.map(toRaceOption),
  ];
  // 함께 달려요의 BOOKMARKED 는 "참여중인 챌린지"다. 참여한 챌린지는 자동으로 관심 이벤트가 된다(E5)
  const runOptions: CommunityScopeOption[] = [
    { scope: ALL_SCOPE, label: t("scopeAllChallenges") },
    ...(participatingChallenges.length > 0
      ? [
          {
            scope: { kind: "BOOKMARKED" } as const,
            label: t("scopeParticipating"),
          },
        ]
      : []),
    ...runRaces.map(toRaceOption),
  ];

  const infoScope = resolveScope(
    filters.infoScope,
    infoOptions,
    getDefaultInfoScope(hasBookmarks),
  );
  const runScope = resolveScope(filters.runScope, runOptions, ALL_SCOPE);
  const scope = tab === "info" ? infoScope : runScope;
  useCommunityTabViewTracking({ tab, scope, enabled: isReady });

  const feed = useCommunityFeed({
    scope: infoScope,
    categoryName: filters.infoCategory,
    enabled: isReady && tab === "info",
  });

  const options = tab === "info" ? infoOptions : runOptions;
  // 관심 이벤트 · 참여 챌린지가 없어 다가오는 대회 · 챌린지 전체를 늘어놓을 때는 라벨을 달지 않는다
  const raceSectionLabel =
    tab === "info"
      ? hasBookmarks
        ? t("bookmarkedSection", { count: infoRaces.length })
        : undefined
      : participatingChallenges.length > 0
      ? t("participatingSection", { count: runRaces.length })
      : undefined;
  const scopeLabel =
    options.find(option => isSameScope(option.scope, scope))?.label ??
    t("scopeAll");

  const scopeRaces =
    infoScope.kind === "RACE"
      ? infoRaces.filter(r => r.raceId === infoScope.raceId)
      : infoScope.kind === "BOOKMARKED"
      ? sortedBookmarkedRaces
      : [];

  const changeTab = (next: CommunityTab) =>
    router.replace(next === "run" ? `${pathname}?tab=run` : pathname, {
      scroll: false,
    });

  const selectScope = (next: CommunityScope) => {
    trackEvent("scope_change", {
      tab,
      from: toAnalyticsScope(scope),
      to: toAnalyticsScope(next),
    });
    updateFilters(tab === "info" ? { infoScope: next } : { runScope: next });
  };

  const selectCategory = (category: string | null) => {
    trackEvent("category_filter", {
      from: toAnalyticsCategory(filters.infoCategory),
      to: toAnalyticsCategory(category),
    });
    updateFilters({ infoCategory: category });
  };

  const goToWrite = (raceId: number, entry: PostCreateEntry) => {
    trackEvent("post_create_start", { entry, event_id: raceId });
    savePendingAnalyticsContext("postCreateEntry", entry);
    router.push(`/races/${raceId}/posts/new`);
  };

  // 개별 이벤트를 골랐으면 그 이벤트로 바로, 전체 · 관심 이벤트면 글을 쓸 이벤트부터 고른다(E5-1-3)
  const startWriting = () =>
    requireLogin(() => {
      if (infoScope.kind === "RACE") {
        goToWrite(infoScope.raceId, "E5-1-1");
      } else {
        setIsWriteSheetOpen(true);
      }
    }, "write");

  const tabs: { value: CommunityTab; label: string }[] = [
    { value: "info", label: t("infoTab") },
    { value: "run", label: t("runTab") },
  ];

  const renderContent = () => {
    if (!isReady) return <Loading className="flex-1" />;
    if (tab === "run") {
      return (
        <CommunityRunList scope={runScope} raceChallenges={raceChallenges} />
      );
    }
    return (
      <CommunityInfoFeed
        scope={infoScope}
        categoryName={filters.infoCategory}
        posts={feed.posts}
        isLoading={feed.isLoading}
        hasMore={feed.hasMore}
        onLoadMore={feed.loadMore}
        isEveryRaceBeforeStart={
          scopeRaces.length > 0 &&
          scopeRaces.every(({ startAt }) => !isReviewOpen(startAt))
        }
        onShowAllEvents={() => updateFilters({ infoScope: ALL_SCOPE })}
      />
    );
  };

  return (
    <>
      <header className="flex h-12 shrink-0 items-center justify-center px-5">
        <h1 className="text-title-bold-20">{t("title")}</h1>
      </header>
      <div className="sticky top-0 z-10 bg-white">
        <UnderlineTabs tabs={tabs} value={tab} onChange={changeTab} />
        <CommunityFilterBar
          scopeLabel={scopeLabel}
          onOpenScope={() => setIsScopeSheetOpen(true)}
          category={filters.infoCategory}
          showCategories={tab === "info"}
          onSelectCategory={selectCategory}
        />
      </div>
      <main className="flex flex-1 flex-col">{renderContent()}</main>
      <CommunityScopeSheet
        open={isScopeSheetOpen}
        onOpenChange={setIsScopeSheetOpen}
        title={t(tab === "info" ? "scopeSheetTitle" : "runScopeSheetTitle")}
        options={options}
        raceSectionLabel={raceSectionLabel}
        selected={scope}
        onSelect={selectScope}
      />
      <CommunityWriteSheet
        open={isWriteSheetOpen}
        onOpenChange={setIsWriteSheetOpen}
        bookmarkedRaces={hasBookmarks ? sortedBookmarkedRaces : []}
        onSelect={raceId => goToWrite(raceId, "E5-1-3")}
      />
      <TabBar
        active="community"
        floatingAction={
          tab === "info" && (
            <Button
              variant="ink"
              size="icon"
              aria-label={t("write")}
              onClick={startWriting}
              className="size-14 shadow-[0_6px_16px_0_rgba(0,0,0,0.2)]"
            >
              <Plus size={26} strokeWidth={2.4} className="text-brand-500" />
            </Button>
          )
        }
      />
    </>
  );
};

export default CommunityPage;
