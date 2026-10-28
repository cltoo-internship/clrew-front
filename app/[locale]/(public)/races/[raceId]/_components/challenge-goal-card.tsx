import { useTranslations } from "next-intl";

import { ChallengeSummary } from "@/core/challenge/types";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface ChallengeGoalCardProps {
  challenge: ChallengeSummary;
  startAt: string;
  ended: boolean;
}

export const ChallengeGoalCard = ({
  challenge,
  startAt,
  ended,
}: ChallengeGoalCardProps) => {
  const t = useTranslations("ChallengeGoal");
  const { formatDday, formatMission } = useRaceFormatter();
  const { certificationCount, goalCount } = challenge;
  const remaining = goalCount - certificationCount;
  const cheer = ended
    ? t("endedCheer")
    : remaining > 0
    ? t("remainingCheer", { remaining })
    : t("achievedCheer");
  const progressPercent = Math.min(100, (certificationCount / goalCount) * 100);

  return (
    <section className="rounded-16 bg-gray-950 p-4 text-white">
      <div className="flex items-center justify-between">
        <span className="text-label-semibold-12 text-brand-500">
          {t("mission")}
        </span>
        <span className="text-body-regular-12 tabular-nums text-gray-400">
          {ended
            ? t("endedAt", { date: formatMonthDayWithWeekday(startAt) })
            : t("untilRace", { dday: formatDday(startAt) })}
        </span>
      </div>
      <h3 className="mt-0.5 text-title-bold-22">
        {formatMission(challenge.missionDistanceKm)}
      </h3>
      <div className="mt-3.5 flex items-baseline gap-1.5 tabular-nums">
        <span className="text-[32px] font-extrabold leading-none tracking-[-0.02em]">
          {certificationCount}
        </span>
        <span className="text-body-regular-14 text-gray-400">
          {t(ended ? "finalGoal" : "goal", { goalCount })}
        </span>
      </div>
      <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.14)]">
        <div
          className="h-full rounded-full bg-brand-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="mt-2.5 text-label-medium-14">{cheer}</p>
    </section>
  );
};
