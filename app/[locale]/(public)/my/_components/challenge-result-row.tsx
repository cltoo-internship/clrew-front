import { Check, Minus } from "lucide-react";
import { useTranslations } from "next-intl";

import { ChallengeResult } from "@/core/challenge/legacy-types";
import { formatRemainingDistance } from "@/core/challenge/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { cn } from "@/util/other-utils";

interface ChallengeResultRowProps {
  result: ChallengeResult;
  distanceKm: number;
  fullName?: boolean;
}

export const ChallengeResultRow = ({
  result,
  distanceKm,
  fullName = false,
}: ChallengeResultRowProps) => {
  const t = useTranslations("ChallengeResultRow");
  const { formatMission } = useRaceFormatter();
  const name = fullName ? result.raceName : result.raceShortName;
  const Icon = result.succeeded ? Check : Minus;

  return (
    <span className="flex items-start gap-1.5 text-body-regular-12">
      <span
        className={cn(
          "mt-px grid size-4 shrink-0 place-items-center rounded-full",
          result.succeeded
            ? "bg-brand-500 text-gray-950"
            : "bg-gray-200 text-gray-500",
        )}
      >
        <Icon size={10} strokeWidth={3.5} />
      </span>
      <span className={cn(!result.succeeded && "text-gray-500")}>
        {result.succeeded
          ? t("succeeded", {
              name,
              mission: formatMission(result.missionDistanceKm),
            })
          : t("shortfall", {
              name,
              missionDistanceKm: result.missionDistanceKm,
              shortfall: formatRemainingDistance(
                distanceKm,
                result.missionDistanceKm,
              ),
            })}
      </span>
    </span>
  );
};
