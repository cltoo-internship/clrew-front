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
import { useMyChallengeRecord } from "@/hooks/agent-query/use-my-challenge-record";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";

const MyChallengeRecordPage = ({ params }: { params: { raceId: string } }) => {
  const t = useTranslations("MyChallenge");
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { record, isLoading } = useMyChallengeRecord(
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

  const ended = record.currentWeek === null;
  const cardData = {
    raceShortName: record.shortName,
    missionDistanceKm: record.missionDistanceKm,
    memberName: myProfile?.name ?? null,
  };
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
      value: t("weeks", { count: record.achievedWeeks.length }),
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
                    achieved: record.achievedWeeks.length,
                    total: CHALLENGE_WEEK_COUNT,
                  })
                : t("ongoingSummary", {
                    joinedWeek: record.joinedWeek,
                    currentWeek: record.currentWeek,
                  })}
            </p>
            <div className="mt-3">
              <ChallengeWeekProgress
                achievedWeeks={record.achievedWeeks}
                currentWeek={record.currentWeek}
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
        {record.weeks.map(week => {
          const achieved = week.certifications.length >= week.goalCount;
          return (
            <section key={week.week} className="mt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-title-bold-16">
                  {t("weekTitle", {
                    week: week.week,
                    mission: week.missionTitle,
                  })}
                </h3>
                <Tag tone={achieved ? "neon" : "gray"} className="tabular-nums">
                  {t(achieved ? "weekAchieved" : "weekProgress", {
                    count: Math.min(week.certifications.length, week.goalCount),
                    goal: week.goalCount,
                  })}
                </Tag>
              </div>
              <ul className="mt-2.5 grid grid-cols-3 gap-2">
                {week.certifications.map(certification => (
                  <li key={certification.id}>
                    <WeekCertificationThumb
                      certification={certification}
                      cardData={cardData}
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </main>
    </>
  );
};

export default MyChallengeRecordPage;
