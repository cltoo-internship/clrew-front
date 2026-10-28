import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertifiableRace } from "@/core/challenge/types";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { cn } from "@/util/other-utils";

interface RacePickerProps {
  races: CertifiableRace[];
  value: number | null;
  onChange: (raceId: number) => void;
}

export const RacePicker = ({ races, value, onChange }: RacePickerProps) => {
  const t = useTranslations("Certify");
  const { formatDday, formatMission } = useRaceFormatter();
  return (
    <div
      role="radiogroup"
      aria-label={t("raceStep")}
      className="overflow-hidden rounded-12 border border-gray-100"
    >
      {races.map(race => {
        const selected = race.raceId === value;
        return (
          <button
            key={race.raceId}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={race.certifiedByMe}
            onClick={() => onChange(race.raceId)}
            className={cn(
              "flex min-h-12 w-full items-center gap-2.5 px-3.5 text-left [&+&]:border-t [&+&]:border-gray-50",
              selected && "bg-gray-950 text-white",
              race.certifiedByMe && "text-gray-400",
            )}
          >
            <span
              className={cn(
                "w-10 shrink-0 text-caption-semibold-11 tabular-nums",
                selected ? "text-brand-500" : "text-gray-500",
              )}
            >
              {formatDday(race.startAt)}
            </span>
            <span className="flex-1 truncate text-label-medium-14">
              {race.shortName}
            </span>
            <span
              className={cn(
                "shrink-0 text-body-regular-12",
                selected && "text-gray-300",
              )}
            >
              {race.certifiedByMe
                ? t("certifiedRace")
                : formatMission(race.missionDistanceKm)}
            </span>
            {selected && (
              <Check
                size={16}
                strokeWidth={2.6}
                className="shrink-0 text-brand-500"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
