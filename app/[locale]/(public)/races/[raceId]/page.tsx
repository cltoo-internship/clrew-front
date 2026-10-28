"use client";

import { Bookmark, Flag, Share2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { ChallengeRunTab } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-run-tab";
import { CommunityInfoTab } from "@/app/[locale]/(public)/races/[raceId]/_components/community-info-tab";
import { RaceActions } from "@/app/[locale]/(public)/races/[raceId]/_components/race-actions";
import { RaceOverview } from "@/app/[locale]/(public)/races/[raceId]/_components/race-overview";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { useRaceDetail } from "@/hooks/agent-query/use-race-detail";
import { useRequireLogin } from "@/hooks/use-require-login";
import { formatNumberWithCommasSafely } from "@/util/value-util";

type RaceTab = "info" | "run";

// ?tab=run 이면 함께 달려요 탭
const RaceDetailPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("RaceDetail");
  const tCommon = useTranslations("Common");
  const raceId = Number(params.raceId);
  const router = useRouter();
  const pathname = usePathname();
  const tab: RaceTab = useSearchParams().get("tab") === "run" ? "run" : "info";
  const { race, isLoading, toggleInterest } = useRaceDetail(raceId);
  const requireLogin = useRequireLogin(
    t("loginReason", { raceShortName: race?.shortName ?? t("thisRace") }),
  );

  const tabs: { value: RaceTab; label: string }[] = [
    { value: "info", label: t("infoTab") },
    { value: "run", label: t("runTab") },
  ];

  const shareCurrentPage = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    toast(t("linkCopied"));
  };

  const changeTab = (next: RaceTab) =>
    router.replace(next === "run" ? `${pathname}?tab=run` : pathname, {
      scroll: false,
    });

  if (isLoading && !race) {
    return (
      <>
        <NavBar />
        <Loading className="flex-1" />
      </>
    );
  }

  if (!race) {
    return (
      <>
        <NavBar />
        <EmptyState
          title={t("notFoundTitle")}
          description={t("notFoundDescription")}
        />
      </>
    );
  }

  return (
    <>
      <NavBar
        title={race.shortName}
        right={
          <button
            type="button"
            aria-label={tCommon("share")}
            onClick={shareCurrentPage}
            className="grid size-11 place-items-center rounded-full"
          >
            <Share2 size={22} />
          </button>
        }
      />
      <main className="flex-1">
        <RaceOverview race={race} />
        <RaceActions
          race={race}
          onToggleInterest={() => requireLogin(toggleInterest)}
        />

        <div className="mt-6 h-2 bg-gray-25" />
        <div className="flex gap-4 px-5 pb-1.5 pt-4 text-body-regular-14 tabular-nums text-gray-700">
          <span className="flex items-center gap-1.5">
            <Bookmark size={16} /> {t("interestRunners")}
            <b>
              {t("people", {
                count: formatNumberWithCommasSafely(race.interestCount),
              })}
            </b>
          </span>
          <span className="flex items-center gap-1.5">
            <Flag size={16} /> {t("challengeCertifications")}
            <b>
              {t("people", {
                count: formatNumberWithCommasSafely(race.certificationCount),
              })}
            </b>
          </span>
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
          <ChallengeRunTab race={race} requireLogin={requireLogin} />
        )}
      </main>
    </>
  );
};

export default RaceDetailPage;
