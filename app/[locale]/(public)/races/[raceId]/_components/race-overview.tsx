import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { Card } from "@/components/ui/card";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDay, formatMonthDayWithWeekday } from "@/util/date-util";
import { joinWithMiddleDot } from "@/util/value-util";

interface RaceOverviewProps {
  race: RaceDetail;
  showDetails: boolean;
}

export const RaceOverview = ({ race, showDetails }: RaceOverviewProps) => {
  const t = useTranslations("RaceOverview");
  const { formatRegistrationPeriod } = useRaceFormatter();
  const rows = [
    { label: t("schedule"), value: formatMonthDayWithWeekday(race.startAt) },
    { label: t("location"), value: race.location },
    { label: t("registration"), value: formatRegistrationPeriod(race) },
  ].filter(({ value }) => value?.trim());

  return (
    <>
      {showDetails && race.imageUrl && (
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
          {joinWithMiddleDot(
            formatMonthDayWithWeekday(race.startAt),
            race.location,
          )}
        </p>
        <h2 className="mt-2 text-title-bold-22">{race.name}</h2>
      </div>

      {showDetails && (
        <Card asChild radius="12" padding="none">
          <dl className="mx-5 mt-4 px-4 py-1.5">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex items-baseline gap-4 py-1.5">
                <dt className="w-14 shrink-0 text-body-regular-12 text-gray-500">
                  {label}
                </dt>
                <dd className="text-body-regular-14 tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
    </>
  );
};
