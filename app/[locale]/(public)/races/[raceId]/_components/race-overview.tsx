import { useTranslations } from "next-intl";

import { RaceActions } from "@/app/[locale]/(public)/races/[raceId]/_components/race-actions";
import { DdayBadge } from "@/components/race/dday-badge";
import { Text } from "@/components/ui/textual";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import {
  formatHourMinute,
  formatMonthDay,
  formatMonthDayWithWeekday,
} from "@/util/date-util";

interface RaceOverviewProps {
  race: RaceDetail;
  showDetails: boolean;
  onToggleInterest: () => void;
}

export const RaceOverview = ({
  race,
  showDetails,
  onToggleInterest,
}: RaceOverviewProps) => {
  const t = useTranslations("RaceOverview");
  const { formatRegistrationPeriod } = useRaceFormatter();
  const rows = [
    {
      label: t("schedule"),
      value: t("startTime", {
        date: formatMonthDayWithWeekday(race.startAt),
        time: formatHourMinute(race.startAt),
      }),
    },
    { label: t("location"), value: race.location },
    { label: t("course"), value: race.distances.join(" · ") },
    { label: t("registration"), value: formatRegistrationPeriod(race) },
  ];

  return (
    <>
      {showDetails && (
        <img
          src={race.imageUrl}
          alt=""
          className="aspect-[390/200] w-full bg-gray-100 object-cover"
        />
      )}
      <div className="px-5 pt-4">
        <p className="flex items-center gap-2 text-body-regular-12 tabular-nums text-gray-500">
          {isRaceEnded(race.startAt) ? (
            <span className="rounded-6 bg-gray-100 px-1.5 py-px text-caption-semibold-11 text-gray-600">
              {t("endedAt", { date: formatMonthDay(race.startAt) })}
            </span>
          ) : (
            <DdayBadge startAt={race.startAt} />
          )}
          {formatMonthDayWithWeekday(race.startAt)} · {race.location}
        </p>
        <h2 className="mt-2 text-title-bold-22">{race.name}</h2>
      </div>

      {showDetails && (
        <>
          <Text
            size="14_normal_150%"
            className="select-text px-5 pt-2 text-gray-700"
          >
            {race.introduction}
          </Text>
          <dl className="mx-5 mt-4 rounded-12 bg-gray-25 px-4 py-1.5">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex gap-4 py-1.5">
                <dt className="w-14 shrink-0 text-body-regular-12 text-gray-500">
                  {label}
                </dt>
                <dd className="text-body-regular-14 tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <RaceActions race={race} onToggleInterest={onToggleInterest} />
        </>
      )}
    </>
  );
};
