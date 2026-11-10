"use client";

import { useState } from "react";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { CertificationCardShareSheet } from "@/components/challenge/card/certification-card-share-sheet";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { chipVariants } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { CheerEmojiTypes } from "@/core/challenge/enums";
import {
  formatDistance,
  formatDuration,
  formatPace,
} from "@/core/challenge/utils";
import { useMyCertification } from "@/hooks/agent-query/use-my-certification";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

const MyCertificationPage = ({
  params,
}: {
  params: { certificationId: string };
}) => {
  const t = useTranslations("MyCertification");
  const { isReady } = useRequireLoginPage();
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

  const { distanceKm, durationSeconds, runDate, reactions } = certification;
  const info = [
    { label: t("distance"), value: `${formatDistance(distanceKm)} km` },
    { label: t("duration"), value: formatDuration(durationSeconds) },
    {
      label: t("pace"),
      value: `${formatPace(distanceKm, durationSeconds)}/km`,
    },
    { label: t("runDate"), value: formatMonthDayWithWeekday(runDate) },
  ];

  return (
    <>
      <NavBar
        title={t("detailTitle", {
          date: formatMonthDayWithWeekday(runDate),
          week: certification.weekNumber,
        })}
      />
      <main className="flex-1 px-5 pb-6">
        <CertificationCard
          certification={certification}
          ratio="STORY"
          className="mx-auto w-[65.14%]"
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

        {reactions.length > 0 && (
          <section className="mt-6">
            <h2 className="text-title-bold-16">{t("reactionsTitle")}</h2>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {reactions.map(({ emoji, count, reactedByMe }) => (
                <li key={emoji}>
                  <span
                    className={cn(
                      chipVariants({
                        variant: "cheer",
                        size: "reaction",
                        selected: reactedByMe,
                      }),
                    )}
                  >
                    <span className="text-[15px]">
                      {CheerEmojiTypes[emoji].optionLabel}
                    </span>
                    {count}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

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
      <CertificationCardShareSheet
        open={isShareSheetOpen}
        onOpenChange={setIsShareSheetOpen}
        certification={certification}
      />
    </>
  );
};

export default MyCertificationPage;
