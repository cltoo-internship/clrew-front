"use client";

import { useTranslations } from "next-intl";

import { WeekCertificationThumb } from "@/app/[locale]/(public)/my/_components/week-certification-thumb";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { useMyRaceCertifications } from "@/hooks/agent-query/use-my-race-certifications";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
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

  return (
    <>
      <NavBar title={record.name} />
      <main className="flex-1 px-5 pb-6 pt-4">
        <div className="flex items-baseline justify-between">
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
                  !week.weekAchievedByMe && "bg-gray-100 text-gray-700",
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
