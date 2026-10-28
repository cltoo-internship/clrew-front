"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { RegistrationStatusTag } from "@/components/race/registration-status-tag";
import { Text } from "@/components/ui/textual";
import { useRaces } from "@/hooks/agent-query/use-races";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { formatNumberWithCommasSafely } from "@/util/value-util";

const COLUMNS = [
  "race",
  "schedule",
  "location",
  "registration",
  "interest",
  "certification",
] as const;

const DashboardRacesPage = () => {
  const t = useTranslations("DashboardRaces");
  const tRegion = useTranslations("Enums.RaceRegion");
  const { formatDday } = useRaceFormatter();
  const { races, isLoading } = useRaces({ sortType: "START_AT" });

  return (
    <div className="flex flex-col gap-4">
      <Text as="h1" size="24_bold">
        {t("title")}
      </Text>
      <table className="w-full text-left text-body-regular-14">
        <thead className="border-b border-gray-100 text-label-semibold-12 text-gray-500">
          <tr>
            {COLUMNS.map(column => (
              <th key={column} className="px-3 py-2 font-semibold">
                {t(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {races.map(race => (
            <tr key={race.id} className="border-b border-gray-50">
              <td className="px-3 py-2.5">
                <Link
                  href={`/races/${race.id}`}
                  className="font-medium hover:underline"
                >
                  {race.name}
                </Link>
              </td>
              <td className="px-3 py-2.5 tabular-nums">
                {formatMonthDayWithWeekday(race.startAt)} ·{" "}
                {formatDday(race.startAt)}
              </td>
              <td className="px-3 py-2.5 text-gray-700">
                {tRegion(race.region)} · {race.location}
              </td>
              <td className="px-3 py-2.5">
                <RegistrationStatusTag status={race.registrationStatus} />
              </td>
              <td className="px-3 py-2.5 tabular-nums">
                {formatNumberWithCommasSafely(race.interestCount)}
              </td>
              <td className="px-3 py-2.5 tabular-nums">
                {formatNumberWithCommasSafely(race.certificationCount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!isLoading && races.length === 0 && (
        <Text size="14_normal" className="text-gray-500">
          {t("empty")}
        </Text>
      )}
    </div>
  );
};

export default DashboardRacesPage;
