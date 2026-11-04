"use client";

import { useTranslations } from "next-intl";

import { ChallengeWeekProgress } from "@/app/[locale]/(public)/my/_components/challenge-week-progress";
import { WeekCertificationThumb } from "@/app/[locale]/(public)/my/_components/week-certification-thumb";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { DdayBadge } from "@/components/race/dday-badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { CHALLENGE_WEEK_COUNT } from "@/core/challenge/types";
import { formatDistance } from "@/core/challenge/utils";
import { useMyRaceCertifications } from "@/hooks/agent-query/use-my-race-certifications";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

const MyChallengeRecordPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("MyChallenge");
  const { isReady } = useRequireLoginPage();
  const { record, isLoading } = useMyRaceCertifications(
    Number(params.raceId),
    isReady,
  );

  if (!record) {
    return (
      <>
        <NavBar />
        {!isReady || isLoading ? (
          <Loading className="flex-1" />
        ) : (
          <EmptyState title={t("notFoundTitle")} />
        )}
      </>
    );
  }

  // 인증한 대회에 현재 주차가 없으면 대회가 끝난 것이다
  const ended = record.currentWeekNumber == null;
  const stats = [
    {
      label: t("certificationCount"),
      value: t("times", { count: record.certificationCount }),
    },
    {
      label: t("totalDistance"),
      value: `${formatDistance(record.totalDistanceKm)} km`,
    },
    {
      label: t("achievedWeeks"),
      value: t("weeks", { count: record.achievedWeekNumbers.length }),
    },
  ];

  return (
    <>
      <NavBar title={record.name} />
      <main className="flex-1 px-5 pb-8">
        <Card asChild radius="12" padding="md">
          <section>
            <p className="flex items-center gap-2 text-body-regular-12 tabular-nums text-gray-500">
              {ended ? (
                <Tag className="h-auto px-1.5 py-px text-caption-semibold-11 text-gray-600">
                  {t("ended")}
                </Tag>
              ) : (
                <DdayBadge startAt={record.startAt} />
              )}
              {formatMonthDayWithWeekday(record.startAt)}
            </p>
            <p className="mt-2 text-title-semibold-14">
              {ended
                ? t("endedSummary", {
                    achieved: record.achievedWeekNumbers.length,
                    total: CHALLENGE_WEEK_COUNT,
                  })
                : t("ongoingSummary", {
                    joinedWeek: record.firstWeekNumber,
                    currentWeek: record.currentWeekNumber ?? 0,
                  })}
            </p>
            <div className="mt-3">
              <ChallengeWeekProgress
                achievedWeekNumbers={record.achievedWeekNumbers}
                currentWeekNumber={record.currentWeekNumber}
              />
            </div>
            <dl className="mt-4 grid grid-cols-3 text-center">
              {stats.map(({ label, value }) => (
                <div key={label}>
                  <dd className="text-title-bold-18 tabular-nums">{value}</dd>
                  <dt className="text-body-regular-12 text-gray-500">
                    {label}
                  </dt>
                </div>
              ))}
            </dl>
          </section>
        </Card>

        <div className="mt-6 flex items-baseline justify-between">
          <h2 className="text-title-bold-18">{t("recordTitle")}</h2>
          <span className="text-body-regular-12 text-gray-500">
            {t("latestWeekFirst")}
          </span>
        </div>
        {record.weeks.map(week => (
          <section key={week.weekNumber} className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="min-w-0 truncate text-title-semibold-14 font-bold">
                {t("weekTitle", {
                  week: week.weekNumber,
                  mission: week.missionTitle,
                })}
              </h3>
              <Tag
                tone={week.weekAchievedByMe ? "neon" : "gray"}
                className={cn(
                  "h-[19px] shrink-0 rounded-full text-caption-semibold-11 tabular-nums",
                  !week.weekAchievedByMe && "bg-gray-100",
                )}
              >
                {t(week.weekAchievedByMe ? "weekAchieved" : "weekProgress", {
                  count: week.myCertificationCount,
                  goal: week.requiredCount,
                })}
              </Tag>
            </div>
            <ul className="mt-2.5 grid grid-cols-3 gap-1">
              {week.certifications.map(certification => (
                <li key={certification.id}>
                  <WeekCertificationThumb certification={certification} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
};

export default MyChallengeRecordPage;
