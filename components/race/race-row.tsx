import { Bookmark, Flag } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { RegistrationStatusTag } from "@/components/race/registration-status-tag";
import { RaceSummary } from "@/core/race/types";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { formatNumberWithCommasSafely } from "@/util/value-util";

export const RaceRow = ({ race }: { race: RaceSummary }) => {
  const t = useTranslations("RaceRow");
  const tRegion = useTranslations("Enums.RaceRegion");
  return (
    <Link
      href={`/races/${race.id}`}
      className="flex items-stretch gap-3.5 py-3 [&+&]:border-t [&+&]:border-gray-50"
    >
      <div className="relative size-[76px] shrink-0 overflow-hidden rounded-12 bg-gray-100">
        <img
          src={race.imageUrl}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
        <DdayBadge
          startAt={race.startAt}
          className="absolute left-1.5 top-1.5"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-body-medium-15">{race.name}</p>
        <p className="flex min-w-0 gap-1.5 text-body-regular-12 tabular-nums text-gray-500">
          <span className="shrink-0 font-semibold text-gray-700">
            {formatMonthDayWithWeekday(race.startAt)}
          </span>
          <span className="truncate">
            {tRegion(race.region)} {race.location}
          </span>
        </p>
        <div className="mt-auto flex items-center gap-1.5 text-body-regular-12 tabular-nums text-gray-700">
          <RegistrationStatusTag status={race.registrationStatus} />
          <span className="flex items-center gap-[3px]">
            <Bookmark size={13} />{" "}
            {formatNumberWithCommasSafely(race.interestCount)}
          </span>
          <span className="flex items-center gap-[3px]">
            <Flag size={13} /> {t("certification")}{" "}
            {formatNumberWithCommasSafely(race.certificationCount)}
          </span>
        </div>
      </div>
    </Link>
  );
};
