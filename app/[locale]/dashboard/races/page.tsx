"use client";

import { useState } from "react";

import { Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { RaceFetchPanel } from "@/app/[locale]/dashboard/_components/race-fetch-panel";
import { RegistrationStatusTag } from "@/components/race/registration-status-tag";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/textual";
import { useAdminRaces } from "@/hooks/agent-query/use-admin-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { formatNumberWithCommasSafely } from "@/util/value-util";

const COLUMNS = [
  "race",
  "schedule",
  "location",
  "registration",
  "edit",
] as const;

const DashboardRacesPage = () => {
  const t = useTranslations("DashboardRaces");
  const { formatDday } = useRaceFormatter();
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const { races, totalRaceCount, isLoading, reloadRaces } = useAdminRaces(
    debouncedKeyword || undefined,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Text as="h1" size="24_bold">
            {t("title")}
          </Text>
          <Text size="14_normal" className="tabular-nums text-gray-500">
            {t("total", {
              count: formatNumberWithCommasSafely(totalRaceCount),
            })}
          </Text>
        </div>
        <RaceFetchPanel onFetched={reloadRaces} />
      </div>

      <Input
        variant="filled"
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        placeholder={t("searchPlaceholder")}
        leftElement={<Search size={16} className="text-gray-400" />}
        containerClassName="max-w-sm"
      />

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
              <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">
                {formatMonthDayWithWeekday(race.startAt)} ·{" "}
                {formatDday(race.startAt)}
              </td>
              <td className="px-3 py-2.5 text-gray-700">{race.location}</td>
              <td className="px-3 py-2.5">
                <RegistrationStatusTag status={race.registrationStatus} />
              </td>
              <td className="px-3 py-2.5">
                <Link
                  href={`/dashboard/races/${race.id}`}
                  className="text-label-semibold-13 text-gray-700 underline"
                >
                  {t("edit")}
                </Link>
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
