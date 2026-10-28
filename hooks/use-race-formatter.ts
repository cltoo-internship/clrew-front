import { useMemo } from "react";

import { useTranslations } from "next-intl";

import { RaceDetail } from "@/core/race/types";
import { getDaysUntilRace, isRegistrationOpen } from "@/core/race/utils";
import { formatHourMinute, formatMonthDayWithWeekday } from "@/util/date-util";

// 대회 표시 문구: D-day("D-5" / "D-DAY" / "종료"), 미션("5km 달리기"), 접수 기간
export function useRaceFormatter() {
  const t = useTranslations("RaceFormat");
  const tEnums = useTranslations("Enums");

  return useMemo(
    () => ({
      formatDday: (startAt: string, today: Date = new Date()) => {
        const days = getDaysUntilRace(startAt, today);
        return days < 0 ? t("ended") : t("dday", { days });
      },
      formatMission: (missionDistanceKm: number) =>
        t("mission", { distanceKm: missionDistanceKm }),
      formatRegistrationPeriod: (
        race: Pick<RaceDetail, "registrationStatus" | "registrationEndAt">,
      ) =>
        isRegistrationOpen(race) && race.registrationEndAt
          ? t("registrationUntil", {
              date: formatMonthDayWithWeekday(race.registrationEndAt),
              time: formatHourMinute(race.registrationEndAt),
            })
          : tEnums(`RaceRegistrationStatus.${race.registrationStatus}`),
    }),
    [t, tEnums],
  );
}
