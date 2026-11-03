import { useTranslations } from "next-intl";

import { Card } from "@/components/ui/card";
import { CHALLENGE_GOAL_STEP, ChallengeSummary } from "@/core/challenge/types";
import { getCertificationDeadline } from "@/core/race/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface ChallengeGoalCardProps {
  challenge: ChallengeSummary;
  startAt: string;
  closed: boolean;
}

const Figure = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-body-regular-12 opacity-70">{label}</p>
    <p className="text-title-bold-22 tabular-nums">{value}</p>
  </div>
);

export const ChallengeGoalCard = ({
  challenge,
  startAt,
  closed,
}: ChallengeGoalCardProps) => {
  const t = useTranslations("ChallengeGoal");
  const { formatMission } = useRaceFormatter();
  const { certificationCount, goalCount, achievedGoal } = challenge;
  const mission = formatMission(challenge.missionDistanceKm);
  const remaining = goalCount - certificationCount;

  if (closed) {
    return (
      <Card asChild tone="dark">
        <section>
          <p className="text-body-regular-12 text-gray-400">
            {t("missionWithName", { mission })}
          </p>
          <h3 className="mt-1 text-title-bold-20 text-brand-500">
            {t("closedTitle")}
          </h3>
          <div className="mt-3 grid grid-cols-2">
            <Figure
              label={t("finalCount")}
              value={t("people", { count: certificationCount })}
            />
            <Figure
              label={t("achievedGoal")}
              value={t("people", { count: goalCount - CHALLENGE_GOAL_STEP })}
            />
          </div>
          <p className="mt-3 text-body-regular-12 text-gray-300">
            {t("closedDescription", {
              date: formatMonthDayWithWeekday(
                getCertificationDeadline(startAt),
              ),
            })}
          </p>
        </section>
      </Card>
    );
  }

  if (achievedGoal) {
    return (
      <Card asChild tone="brand">
        <section>
          <h3 className="text-title-bold-20">
            {t("achievedTitle", { goalCount: achievedGoal.goalCount })}
          </h3>
          <p className="mt-1 text-body-regular-14">
            {t("achievedDescription", {
              name: achievedGoal.contributorName ?? "",
            })}
          </p>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-body-regular-12">{t("nextGoal")}</span>
            <span className="text-title-bold-16 tabular-nums">
              {t("nextGoalCount", { goalCount, step: CHALLENGE_GOAL_STEP })}
            </span>
          </div>
          <p className="mt-3 text-label-semibold-12">
            {t("nextGoalCheer", { remaining })}
          </p>
        </section>
      </Card>
    );
  }

  return (
    <Card asChild tone="dark">
      <section>
        <p className="text-body-regular-12 text-gray-400">{t("mission")}</p>
        <h3 className="mt-0.5 text-title-bold-22 text-brand-500">{mission}</h3>
        <div className="mt-3 grid grid-cols-2">
          <Figure
            label={t("currentCount")}
            value={t("people", { count: certificationCount })}
          />
          <Figure
            label={t("goalCount", { step: CHALLENGE_GOAL_STEP })}
            value={t("people", { count: goalCount })}
          />
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgba(255,255,255,0.18)]">
          <div
            className="h-full rounded-full bg-brand-500"
            style={{
              width: `${Math.min(
                100,
                (certificationCount / goalCount) * 100,
              )}%`,
            }}
          />
        </div>
        <p className="mt-3 text-label-semibold-12">
          {t("remainingCheer", { remaining })}
        </p>
      </section>
    </Card>
  );
};
