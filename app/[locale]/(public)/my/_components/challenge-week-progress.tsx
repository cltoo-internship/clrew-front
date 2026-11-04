import { useTranslations } from "next-intl";

import { CHALLENGE_WEEK_COUNT } from "@/core/challenge/types";
import { cn } from "@/util/other-utils";

interface ChallengeWeekProgressProps {
  achievedWeekNumbers: number[];
  currentWeekNumber?: number;
}

// 달성 주차는 라임, 현재 주차는 검정, 남은 주차는 빈칸
export const ChallengeWeekProgress = ({
  achievedWeekNumbers,
  currentWeekNumber,
}: ChallengeWeekProgressProps) => {
  const t = useTranslations("MyChallenge");
  return (
    <ol
      aria-label={t("progressLabel", {
        achieved: achievedWeekNumbers.length,
        total: CHALLENGE_WEEK_COUNT,
      })}
      className="grid grid-cols-8 gap-1"
    >
      {Array.from({ length: CHALLENGE_WEEK_COUNT }, (_, index) => {
        const week = index + 1;
        return (
          <li
            key={week}
            className={cn(
              "h-1.5 rounded-full bg-gray-100",
              week === currentWeekNumber && "bg-gray-950",
              achievedWeekNumbers.includes(week) && "bg-brand-500",
            )}
          />
        );
      })}
    </ol>
  );
};
