import Link from "next/link";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { RegistrationStatusTag } from "@/components/race/registration-status-tag";
import { RaceSummary } from "@/core/race/types";
import { EventCardSource } from "@/util/analytics-util";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { trackEventCardClick } from "@/util/event-card-analytics-util";
import { joinWithMiddleDot } from "@/util/value-util";

interface RaceRowProps {
  race: RaceSummary;
  source: EventCardSource;
}

export const RaceRow = ({ race, source }: RaceRowProps) => {
  const t = useTranslations("RaceRow");
  return (
    <Link
      href={`/races/${race.id}`}
      onClick={() => trackEventCardClick(race.id, source)}
      className="flex items-center gap-3 py-2"
    >
      <div className="relative size-20 shrink-0 overflow-hidden rounded-8 bg-gray-100">
        <img
          src={race.imageUrl ?? undefined}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
        <DdayBadge startAt={race.startAt} className="absolute left-1 top-1" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-title-bold-16">{race.name}</p>
        <p className="truncate text-body-regular-12 tabular-nums text-gray-500">
          {joinWithMiddleDot(
            formatMonthDayWithWeekday(race.startAt),
            race.location,
          )}
        </p>
        <div className="flex items-center gap-2">
          <RegistrationStatusTag status={race.registrationStatus} />
          <span className="text-body-regular-12 tabular-nums text-gray-500">
            {t("bookmarkedMemberCount", { count: race.bookmarkedMemberCount })}
          </span>
          <span className="text-body-regular-12 tabular-nums text-gray-500">
            {t("certifiedMemberCount", {
              count: race.certifiedMemberCount,
            })}
          </span>
        </div>
      </div>
    </Link>
  );
};
