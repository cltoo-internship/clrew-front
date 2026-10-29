"use client";

import { Pencil } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
import { CommunityInfoTab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-info-tab";
import { RaceMoreMenu } from "@/app/[locale]/(public)/races/[raceId]/_components/race-more-menu";
import { RaceOverview } from "@/app/[locale]/(public)/races/[raceId]/_components/race-overview";
import { NavBar } from "@/components/layout/nav-bar";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { isRaceEnded } from "@/core/race/utils";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useRequireLogin } from "@/hooks/use-require-login";
import { formatNumberWithCommasSafely } from "@/util/value-util";

type RaceTab = "info" | "run";

const RaceDetailPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("RaceDetail");
  const tLogin = useTranslations("LoginSheet");
  const raceId = Number(params.raceId);
  const router = useRouter();
  const pathname = usePathname();
  const tab: RaceTab = useSearchParams().get("tab") === "run" ? "run" : "info";
  const { race, isLoading, toggleInterest, leaveRace } = useRaceDetail(raceId);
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
        right={<RaceMoreMenu race={race} onLeave={leaveRace} />}
      />
      <main className="flex-1">
        <RaceOverview
          race={race}
          showDetails={tab === "info" && !ended}
          onToggleInterest={() => requireLogin(toggleInterest)}
        />
        <p className="mx-5 mt-4 flex items-center gap-2 rounded-8 bg-gray-25 px-3 py-2 text-body-regular-12 tabular-nums text-gray-700">
          <span className="size-1.5 rounded-full bg-brand-500" />
          {t(ended ? "finalStatus" : "status", {
            interest: formatNumberWithCommasSafely(race.interestCount),
            certification: formatNumberWithCommasSafely(
              race.certificationCount,
            ),
          })}
        </p>

        <UnderlineTabs
          tabs={tabs}
          value={tab}
          onChange={changeTab}
          className="sticky top-12 z-10 mt-4"
        />
        {tab === "info" ? (
          <CommunityInfoTab race={race} requireLogin={requireLogin} />
        ) : (
          <ChallengeRunTab race={race} requireLogin={requireLogin} />
        )}
      </main>
      <TabBar
        active="community"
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
