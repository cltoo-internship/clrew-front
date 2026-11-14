"use client";

import { useState } from "react";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChallengeCertifyFab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-certify-fab";
import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
import { CommunityInfoTab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-info-tab";
import { CommunityWriteFab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-write-fab";
import { RaceDetailActions } from "@/app/[locale]/(public)/races/[raceId]/_components/race-detail-actions";
import { RaceOverview } from "@/app/[locale]/(public)/races/[raceId]/_components/race-overview";
import { NavBar } from "@/components/layout/nav-bar";
import { ShareCurrentPageButton } from "@/components/layout/share-current-page-button";
import { parseTabBarItem, TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { RaceDetailTab } from "@/core/race/types";
import {
  getRaceDetailTabHref,
  isRaceEnded,
  RACE_BOARD_VIEW,
} from "@/core/race/utils";
import { useChallenge } from "@/hooks/agent-query/use-challenge";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useElementOutOfView } from "@/hooks/use-element-out-of-view";
import { useRequireLogin } from "@/hooks/use-require-login";
import { useScrollPastElementOnEntry } from "@/hooks/use-scroll-past-element-on-entry";
import { useScrollTabContentToTop } from "@/hooks/use-scroll-tab-content-to-top";
import { useTrackEventDetailView } from "@/hooks/use-track-event-detail-view";

// NavBar 높이(h-12). 탭도 sticky top-12 로 이 아래에 붙는다
const NAV_BAR_HEIGHT = 48;

const RaceDetailPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("RaceDetail");
  const tLogin = useTranslations("LoginSheet");
  const raceId = Number(params.raceId);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab: RaceDetailTab = searchParams.get("tab") === "run" ? "run" : "info";
  // 들어온 하단 탭(홈 · 커뮤니티 · 마이)을 탭 바에서 활성으로 유지한다
  const enteredFrom = parseTabBarItem(searchParams.get("from"));
  useTrackEventDetailView(raceId, searchParams.get("from"));
  const { race, isLoading } = useRaceDetail(raceId);
  // 함께 달려요 탭의 대시보드와 탭 바의 인증 FAB 가 같이 쓴다
  const { challenge } = useChallenge(raceId, tab === "run");
  const requireLogin = useRequireLogin(tLogin("reason"));
  // 탭 위 대회 정보 영역. 이 영역이 헤더 위로 다 지나가는 순간 탭이 헤더에 닿는다
  const [overview, setOverview] = useState<HTMLDivElement | null>(null);
  const isOverviewHidden = useElementOutOfView(overview, {
    topOffset: NAV_BAR_HEIGHT,
  });
  // 커뮤니티 게시글 [정보 더 보기](E5-1-2)로 들어오면 탭이 헤더 아래 붙은 위치에서 시작한다
  useScrollPastElementOnEntry({
    element: overview,
    topOffset: NAV_BAR_HEIGHT,
    enabled: tab === "info" && searchParams.get("view") === RACE_BOARD_VIEW,
  });
  const initialCategoryId = Number(searchParams.get("categoryId")) || undefined;
  useScrollTabContentToTop({
    tab,
    anchor: overview,
    topOffset: NAV_BAR_HEIGHT,
    isTabStuck: isOverviewHidden,
  });

  const tabs: { value: RaceDetailTab; label: string }[] = [
    { value: "info", label: t("infoTab") },
    { value: "run", label: t("runTab") },
  ];

  const changeTab = (next: RaceDetailTab) =>
    router.replace(getRaceDetailTabHref(pathname, searchParams, next), {
      scroll: false,
    });

  if (!race) {
    return (
      <>
        <NavBar title={t("title")} />
        {isLoading ? (
          <Loading className="flex-1" />
        ) : (
          <EmptyState
            title={t("notFoundTitle")}
            description={t("notFoundDescription")}
          />
        )}
      </>
    );
  }

  const ended = isRaceEnded(race.startAt);

  return (
    <>
      <NavBar
        title={isOverviewHidden ? race.name : t("title")}
        right={<ShareCurrentPageButton title={race.name} />}
      />
      <main className="flex-1">
        {/* 탭과의 간격을 탭의 margin 이 아니라 이 영역의 padding 으로 둬야 영역 끝이 곧 탭 위치가 된다 */}
        <div ref={setOverview} className="pb-4">
          <RaceOverview race={race} showDetails={tab === "info"} />
          {tab === "info" && <RaceDetailActions race={race} />}
        </div>

        <UnderlineTabs
          tabs={tabs}
          value={tab}
          onChange={changeTab}
          className="sticky top-12 z-10"
        />
        {/* 탭이 헤더 아래 붙은 상태(E1-2)로 시작하거나 탭을 바꿀 때 콘텐츠가 짧아도 그 위치까지 스크롤할 수 있게 화면 높이만큼은 둔다 */}
        <div className="min-h-[calc(100dvh-96px)]">
          {tab === "info" ? (
            <CommunityInfoTab
              race={race}
              initialCategoryId={initialCategoryId}
              requireLogin={requireLogin}
            />
          ) : (
            <ChallengeRunTab
              race={race}
              challenge={challenge}
              requireLogin={requireLogin}
            />
          )}
        </div>
      </main>
      <TabBar
        active={enteredFrom}
        floatingAction={
          tab === "info" ? (
            <CommunityWriteFab
              raceId={race.id}
              ended={ended}
              requireLogin={requireLogin}
            />
          ) : (
            challenge && (
              <ChallengeCertifyFab
                challenge={challenge}
                requireLogin={requireLogin}
              />
            )
          )
        }
      />
    </>
  );
};

export default RaceDetailPage;
