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
import { getRaceDetailTabHref, isRaceEnded } from "@/core/race/utils";
import { useChallenge } from "@/hooks/agent-query/use-challenge";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useElementOutOfView } from "@/hooks/use-element-out-of-view";
import { useRequireLogin } from "@/hooks/use-require-login";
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
          <RaceOverview race={race} showDetails={tab === "info" && !ended} />
          {tab === "info" && <RaceDetailActions race={race} />}
        </div>

        <UnderlineTabs
          tabs={tabs}
          value={tab}
          onChange={changeTab}
          className="sticky top-12 z-10"
        />
        {tab === "info" ? (
          <CommunityInfoTab race={race} requireLogin={requireLogin} />
        ) : (
          <ChallengeRunTab
            race={race}
            challenge={challenge}
            requireLogin={requireLogin}
          />
        )}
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
