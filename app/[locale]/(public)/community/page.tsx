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
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { CommunityScope } from "@/core/community/types";
import { getDefaultInfoScope, isSameScope } from "@/core/community/utils";
import { isReviewOpen, sortRacesUpcomingFirst } from "@/core/race/utils";
import { useMyBookmarkedRaces } from "@/hooks/agent-query/use-my-bookmarked-races";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRaceChallenges } from "@/hooks/agent-query/use-race-challenges";
import { useCommunityFeed } from "@/hooks/use-community-feed";
import { useCommunityFilters } from "@/hooks/use-community-filters";
import { useRequireLogin } from "@/hooks/use-require-login";

type CommunityTab = "info" | "run";

const ALL_SCOPE: CommunityScope = { kind: "ALL" };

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

  const { raceChallenges } = useRaceChallenges();
  const { races: myBookmarkedRaces, isLoading: isBookmarkedRacesLoading } =
    useMyBookmarkedRaces(isLoggedIn);

  const sortedBookmarkedRaces = sortRacesUpcomingFirst(myBookmarkedRaces);
  const hasBookmarks = sortedBookmarkedRaces.length > 0;
  const isReady = isLoaded && (!isLoggedIn || !isBookmarkedRacesLoading);

  const infoScope =
    filters.infoScope ?? getDefaultInfoScope(isLoggedIn && hasBookmarks);
  const runScope = filters.runScope ?? ALL_SCOPE;
  const scope = tab === "info" ? infoScope : runScope;

  const feed = useCommunityFeed({
    scope: infoScope,
    categoryName: filters.infoCategory,
    enabled: isReady && tab === "info",
  });

  const participatingChallenges = (raceChallenges ?? []).filter(
    ({ participating }) => participating,
  );

  const infoOptions: CommunityScopeOption[] = [
    { scope: ALL_SCOPE, label: t("scopeAll") },
    ...(isLoggedIn && hasBookmarks
      ? [
          {
            scope: { kind: "BOOKMARKED" } as const,
            label: t("scopeBookmarked"),
          },
        ]
      : []),
    ...sortedBookmarkedRaces.map(({ raceId, name, startAt }) => ({
      scope: { kind: "RACE", raceId } as const,
      label: name,
      startAt,
    })),
  ];
  const runOptions: CommunityScopeOption[] = [
    { scope: ALL_SCOPE, label: t("scopeAll") },
    ...participatingChallenges.map(({ raceId, name, startAt }) => ({
      scope: { kind: "RACE", raceId } as const,
      label: name,
      startAt,
    })),
  ];
  const options = tab === "info" ? infoOptions : runOptions;
  const scopeLabel =
    options.find(option => isSameScope(option.scope, scope))?.label ??
    t("scopeAll");

  const scopeRaces =
    infoScope.kind === "RACE"
      ? sortedBookmarkedRaces.filter(r => r.raceId === infoScope.raceId)
      : infoScope.kind === "BOOKMARKED"
      ? sortedBookmarkedRaces
      : [];

  const changeTab = (next: CommunityTab) =>
    router.replace(next === "run" ? `${pathname}?tab=run` : pathname, {
      scroll: false,
    });

  const selectScope = (next: CommunityScope) =>
    updateFilters(tab === "info" ? { infoScope: next } : { runScope: next });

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
          onSelectCategory={category =>
            updateFilters({ infoCategory: category })
          }
        />
      </div>
      <main className="flex flex-1 flex-col">{renderContent()}</main>
      <CommunityScopeSheet
        open={isScopeSheetOpen}
        onOpenChange={setIsScopeSheetOpen}
        options={options}
        selected={scope}
        onSelect={selectScope}
      />
      <TabBar
        active="community"
        floatingAction={
          tab === "info" &&
          infoScope.kind === "RACE" && (
            <Button
              variant="ink"
              size="icon"
              aria-label={t("write")}
              onClick={() =>
                requireLogin(() =>
                  router.push(`/races/${infoScope.raceId}/posts/new`),
                )
              }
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
