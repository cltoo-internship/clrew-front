"use client";

import { Pencil } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChallengeCertifyFab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-certify-fab";
import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
import { CommunityInfoTab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-info-tab";
import { RaceDetailActions } from "@/app/[locale]/(public)/races/[raceId]/_components/race-detail-actions";
import { RaceOverview } from "@/app/[locale]/(public)/races/[raceId]/_components/race-overview";
import { NavBar } from "@/components/layout/nav-bar";
import { ShareCurrentPageButton } from "@/components/layout/share-current-page-button";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { isRaceEnded } from "@/core/race/utils";
import { useChallenge } from "@/hooks/agent-query/use-challenge";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useRequireLogin } from "@/hooks/use-require-login";

type RaceTab = "info" | "run";

const RaceDetailPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("RaceDetail");
  const tLogin = useTranslations("LoginSheet");
  const raceId = Number(params.raceId);
  const router = useRouter();
  const pathname = usePathname();
  const tab: RaceTab = useSearchParams().get("tab") === "run" ? "run" : "info";
  const { race, isLoading } = useRaceDetail(raceId);
  // 함께 달려요 탭의 대시보드와 탭 바의 인증 FAB 가 같이 쓴다
  const { challenge } = useChallenge(raceId, tab === "run");
  const requireLogin = useRequireLogin(tLogin("reason"));

  const tabs: { value: RaceTab; label: string }[] = [
    { value: "info", label: t("infoTab") },
    { value: "run", label: t("runTab") },
  ];

  const changeTab = (next: RaceTab) =>
    router.replace(next === "run" ? `${pathname}?tab=run` : pathname, {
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
        title={t("title")}
        right={<ShareCurrentPageButton title={race.name} />}
      />
      <main className="flex-1">
        <RaceOverview race={race} showDetails={tab === "info" && !ended} />
        {tab === "info" && <RaceDetailActions race={race} />}

        <UnderlineTabs
          tabs={tabs}
          value={tab}
          onChange={changeTab}
          className="sticky top-12 z-10 mt-4"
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
        active="community"
        floatingAction={
          tab === "run" &&
          challenge && (
            <ChallengeCertifyFab
              challenge={challenge}
              requireLogin={requireLogin}
            />
          )
        }
        action={
          tab === "info" && (
            <Button
              variant="neon"
              size="md"
              fontSize="16_bold"
              onClick={() =>
                requireLogin(() => router.push(`/races/${race.id}/posts/new`))
              }
            >
              <Pencil size={16} strokeWidth={2.2} /> {t("write")}
            </Button>
          )
        }
      />
    </>
  );
};

export default RaceDetailPage;
