import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { CertifiableRace } from "@/core/challenge/legacy-types";
import { formatDistance } from "@/core/challenge/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDay } from "@/util/date-util";
import { cn } from "@/util/other-utils";

interface ChallengePickerProps {
  races: CertifiableRace[];
  value: number[];
  onChange: (raceIds: number[]) => void;
}

export const ChallengePicker = ({
  races,
  value,
  onChange,
}: ChallengePickerProps) => {
  const t = useTranslations("Certify");
  const { formatMission } = useRaceFormatter();
  const selectedMission = races.find(r => value.includes(r.raceId))
    ?.missionDistanceKm;

  const toggle = (raceId: number) =>
    onChange(
      value.includes(raceId)
        ? value.filter(id => id !== raceId)
        : [...value, raceId],
    );

  return (
    <div className="grid gap-2">
      {races.map(race => {
        const checked = value.includes(race.raceId);
        const mine = race.myCertification;
        const mismatched =
          selectedMission !== undefined &&
          race.missionDistanceKm !== selectedMission;
        const caption = mine
          ? t(mine.succeeded ? "certifiedCaption" : "shortfallCaption", {
              date: formatMonthDay(mine.runDate),
              distanceKm: formatDistance(mine.distanceKm),
            })
          : mismatched
          ? t("mismatchCaption")
          : null;

        return (
          <Button
            key={race.raceId}
            variant="option"
            role="checkbox"
            aria-checked={checked}
            disabled={!!mine || mismatched}
            onClick={() => toggle(race.raceId)}
          >
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-4 border",
                checked
                  ? "border-brand-500 bg-brand-500 text-gray-950"
                  : "border-gray-200 bg-white",
              )}
            >
              {checked && <Check size={14} strokeWidth={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <DdayBadge startAt={race.startAt} />
                <span className="truncate text-title-semibold-14">
                  {race.name}
                </span>
              </span>
              {caption && (
                <span className="mt-0.5 block text-body-regular-12">
                  {caption}
                </span>
              )}
            </span>
            {mine ? (
              <Tag>{mine.succeeded ? t("certifiedTag") : "−"}</Tag>
            ) : (
              <span className="shrink-0 text-right">
                <span className="block text-caption-regular-11 text-gray-500">
                  {t("goal")}
                </span>
                <span className="text-title-semibold-14">
                  {formatMission(race.missionDistanceKm)}
                </span>
              </span>
            )}
          </Button>
        );
      })}
    </div>
  );
};
