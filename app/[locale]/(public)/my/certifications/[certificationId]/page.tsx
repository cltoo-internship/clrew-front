"use client";

import { useState } from "react";

import { ChevronRight, Info } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ChallengeResultRow } from "@/app/[locale]/(public)/my/_components/challenge-result-row";
import { CertificationCard } from "@/components/challenge/certification-card";
import { CertificationShareSheet } from "@/components/challenge/certification-share-sheet";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import {
  formatDistance,
  formatDuration,
  formatPace,
} from "@/core/challenge/utils";
import { useMyCertification } from "@/hooks/agent-query/use-my-certification";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";

const MyCertificationPage = ({
  params,
}: {
  params: { certificationId: string };
}) => {
  const t = useTranslations("MyCertification");
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { certification, isLoading } = useMyCertification(
    Number(params.certificationId),
    isReady,
  );
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  if (!certification) {
    return (
      <>
        <NavBar title={t("title")} />
        {!isReady || isLoading ? (
          <Loading className="flex-1" />
        ) : (
          <EmptyState title={t("notFoundTitle")} />
        )}
      </>
    );
  }

  const { results, distanceKm, durationSeconds } = certification;
  const firstResult = results[0];
  const info = [
    {
      label: t("runDate"),
      value: formatMonthDayWithWeekday(certification.runDate),
    },
    { label: t("distance"), value: `${formatDistance(distanceKm)} km` },
    { label: t("duration"), value: formatDuration(durationSeconds) },
    {
      label: t("pace"),
      value: `${formatPace(distanceKm, durationSeconds)}/km`,
    },
  ];

  const cardData = {
    ...certification,
    raceShortName: t("raceLabel", {
      name: firstResult?.raceShortName ?? "",
      others: results.length - 1,
    }),
    missionDistanceKm: firstResult?.missionDistanceKm ?? 0,
    memberName: myProfile?.name ?? null,
  };

  return (
    <>
      <NavBar title={t("title")} />
      <main className="flex-1 px-5 pb-6">
        <CertificationCard
          certification={cardData}
          className="mx-auto max-w-sm"
        />

        <Card asChild radius="12" padding="md">
          <dl className="mt-4 grid grid-cols-2 gap-y-3">
            {info.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-body-regular-12 text-gray-500">{label}</dt>
                <dd className="text-title-bold-18 tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <h2 className="mt-6 text-title-bold-16">{t("challengesTitle")}</h2>
        <ul className="mt-2 grid gap-2">
          {results.map(result => (
            <li key={result.raceId}>
              <Card asChild tone="outline" radius="12" padding="none">
                <Link
                  href={`/races/${result.raceId}?tab=run`}
                  className="flex items-center gap-2 px-3.5 py-3"
                >
                  <span className="flex-1">
                    <ChallengeResultRow
                      result={result}
                      distanceKm={distanceKm}
                      fullName
                    />
                  </span>
                  <span className="flex shrink-0 items-center text-body-regular-12 text-gray-500">
                    {t(result.succeeded ? "succeeded" : "shortfall")}
                    <ChevronRight size={14} />
                  </span>
                </Link>
              </Card>
            </li>
          ))}
        </ul>

        <Notice icon={Info} className="mt-4">
          {t("immutableNotice")}
        </Notice>
      </main>
      <BottomActionBar className="border-t-0">
        <Button
          variant="neon"
          size="lg"
          onClick={() => setIsShareSheetOpen(true)}
        >
          {t("shareCard")}
        </Button>
      </BottomActionBar>
      <CertificationShareSheet
        open={isShareSheetOpen}
        onOpenChange={setIsShareSheetOpen}
        certification={cardData}
      />
    </>
  );
};

export default MyCertificationPage;
