import { Calendar, Clock, Footprints, MapPin, Route } from "lucide-react";
import { useTranslations } from "next-intl";

import { RegistrationStatusTag } from "@/components/race/registration-status-tag";
import { Text } from "@/components/ui/textual";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import {
  formatHourMinute,
  formatMonthDay,
  formatMonthDayWithWeekday,
  KO_DAYS,
} from "@/util/date-util";
import { cn } from "@/util/other-utils";

export const RaceOverview = ({ race }: { race: RaceDetail }) => {
  const t = useTranslations("RaceOverview");
  const { formatDday, formatRegistrationPeriod } = useRaceFormatter();
  const startAt = new Date(race.startAt);
  const ended = isRaceEnded(race.startAt);
  const rows = [
    {
      icon: Calendar,
      label: t("schedule"),
      value: t("startTime", {
        date: formatMonthDayWithWeekday(startAt),
        time: formatHourMinute(startAt),
      }),
    },
    { icon: MapPin, label: t("location"), value: race.location },
    {
      icon: Footprints,
      label: t("distances"),
      value: race.distances.join(", "),
    },
    { icon: Route, label: t("course"), value: race.course },
    {
      icon: Clock,
      label: t("registration"),
      value: formatRegistrationPeriod(race),
    },
  ];

  return (
    <>
      <div className="px-4">
        <div className="relative aspect-video overflow-hidden rounded-16 bg-gray-100">
          <img src={race.imageUrl} alt="" className="size-full object-cover" />
          <div className="absolute left-3.5 top-3.5 rounded-8 bg-gray-950 px-2.5 py-1.5 text-center tabular-nums text-white">
            <div className="text-[20px] font-extrabold leading-[1.1]">
              {formatMonthDay(startAt)}
            </div>
            <div
              className={cn(
                "text-caption-semibold-11",
                ended ? "text-gray-400" : "text-brand-500",
              )}
            >
              {t("weekday", { weekday: KO_DAYS[startAt.getDay()] })}{" "}
              {formatDday(race.startAt)}
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4">
        <RegistrationStatusTag status={race.registrationStatus} />
        <h2 className="mb-1 mt-2 text-title-bold-22">{race.name}</h2>
        <Text size="14_normal_150%" className="select-text text-gray-700">
          {race.introduction}
        </Text>
      </div>

      <dl className="mx-5 mt-3.5 rounded-12 bg-gray-25">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-2.5 px-3.5 py-2.5">
            <Icon size={18} className="mt-0.5 shrink-0" />
            <dt className="w-[30px] shrink-0 text-title-semibold-14">
              {label}
            </dt>
            <dd className="text-body-regular-14 tabular-nums text-gray-700">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
};
