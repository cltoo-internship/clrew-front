import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { Card } from "@/components/ui/card";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDay, formatMonthDayWithWeekday } from "@/util/date-util";

interface RaceOverviewProps {
  race: RaceDetail;
  // 정보 나눠요 탭에서만 대표 이미지와 정보 칸(일정 · 장소 · 코스 · 접수 기간)을 그린다. 끝난 대회도 같다(422:2984)
  showDetails: boolean;
}

export const RaceOverview = ({ race, showDetails }: RaceOverviewProps) => {
  const t = useTranslations("RaceOverview");
  const { formatRegistrationPeriod, formatCourses } = useRaceFormatter();
  const rows = [
    { label: t("schedule"), value: formatMonthDayWithWeekday(race.startAt) },
    { label: t("location"), value: race.location },
    { label: t("course"), value: formatCourses(race.courses) },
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
        {isRaceEnded(race.startAt) ? (
          <span className="inline-block rounded-4 bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium leading-normal text-gray-700">
            {t("endedAt", { date: formatMonthDay(race.startAt) })}
          </span>
        ) : (
          <DdayBadge startAt={race.startAt} className="inline-block" />
        )}
        <h2 className="mt-4 text-title-bold-22">{race.name}</h2>
      </div>

      {showDetails && (
        <Card asChild radius="12" padding="md">
          <dl className="mx-5 mt-4 grid gap-2">
            {rows.map(({ label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <dt className="w-[60px] shrink-0 text-body-medium-12 leading-[20px] text-gray-500">
                  {label}
                </dt>
                <dd className="min-w-0 flex-1 text-body-regular-14 tabular-nums text-gray-900">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      )}
    </>
  );
};
