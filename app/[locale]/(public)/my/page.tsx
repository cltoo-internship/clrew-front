"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { ChallengeResultRow } from "@/app/[locale]/(public)/my/_components/challenge-result-row";
import { RunningCalendar } from "@/app/[locale]/(public)/my/_components/running-calendar";
import { TabBar } from "@/components/layout/tab-bar";
import { Loading } from "@/components/loading";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  formatDistance,
  formatDuration,
  formatPace,
  summarizeMyCertifications,
} from "@/core/challenge/utils";
import { useMyCertifications } from "@/hooks/agent-query/use-my-certifications";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";

const MyPage = () => {
  const t = useTranslations("My");
  const tEnums = useTranslations("Enums");
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { certifications, isLoading } = useMyCertifications(isReady);

  if (!isReady || !myProfile) {
    return <Loading className="flex-1" />;
  }

  const summary = summarizeMyCertifications(certifications);
  const profileDetails = [
    myProfile.runningPace &&
      t("pace", { pace: tEnums(`RunningPace.${myProfile.runningPace}`) }),
    myProfile.interestKeywords.length > 0 &&
      t("keywords", {
        keywords: myProfile.interestKeywords
          .map(k => tEnums(`RunningKeyword.${k}`))
          .join(", "),
      }),
  ].filter(Boolean);
  const stats = [
    {
      label: t("totalCount"),
      value: t("times", { count: summary.totalCount }),
    },
    {
      label: t("successCount"),
      value: t("items", { count: summary.successCount }),
    },
    {
      label: t("shortfallCount"),
      value: t("items", { count: summary.shortfallCount }),
    },
  ];

  return (
    <>
      <header className="flex h-12 items-center px-5">
        <h1 className="text-title-bold-20">{t("title")}</h1>
      </header>
      <main className="flex-1 px-5 pb-8">
        <section className="flex items-center gap-3 pt-2">
          <Avatar name={myProfile.name} className="size-14 text-xl" />
          <div className="min-w-0">
            <p className="text-title-bold-18">{myProfile.name}</p>
            {profileDetails.length > 0 && (
              <p className="text-body-regular-12 text-gray-500">
                {profileDetails.join(" · ")}
              </p>
            )}
          </div>
        </section>

        <dl className="mt-4 grid grid-cols-3 rounded-12 bg-gray-25 py-4 text-center">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dd className="text-title-bold-20 tabular-nums">{value}</dd>
              <dt className="text-body-regular-12 text-gray-500">{label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-6">
          <RunningCalendar certifications={certifications} />
        </div>

        <section className="mt-6 border-t border-gray-100 pt-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-title-bold-18">{t("historyTitle")}</h2>
            <span className="text-body-regular-12 text-gray-500">
              {t("latestFirst")}
            </span>
          </div>
          {certifications.map(certification => (
            <Link
              key={certification.id}
              href={`/my/certifications/${certification.id}`}
              className="flex items-center gap-3 py-3"
            >
              {certification.imageUrl ? (
                <img
                  src={certification.imageUrl}
                  alt=""
                  className="size-16 shrink-0 rounded-8 bg-gray-100 object-cover"
                />
              ) : (
                <span className="grid size-16 shrink-0 place-items-center rounded-8 bg-brand-500 text-title-bold-16 tabular-nums">
                  {formatDistance(certification.distanceKm)}
                </span>
              )}
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="text-title-bold-16 tabular-nums">
                  {formatMonthDayWithWeekday(certification.runDate)}
                </span>
                <span className="text-body-regular-12 tabular-nums text-gray-500">
                  {formatDistance(certification.distanceKm)}km ·{" "}
                  {formatDuration(certification.durationSeconds)} ·{" "}
                  {formatPace(
                    certification.distanceKm,
                    certification.durationSeconds,
                  )}
                  /km
                </span>
                {certification.results.map(result => (
                  <ChallengeResultRow
                    key={result.raceId}
                    result={result}
                    distanceKm={certification.distanceKm}
                  />
                ))}
              </span>
              <ChevronRight size={16} className="shrink-0 text-gray-400" />
            </Link>
          ))}
          {!isLoading && certifications.length === 0 && (
            <EmptyState
              title={t("emptyTitle")}
              description={t("emptyDescription")}
            />
          )}
        </section>
      </main>
      <TabBar active="my" />
    </>
  );
};

export default MyPage;
