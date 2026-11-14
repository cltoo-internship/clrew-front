import { useMemo } from "react";

import { useTranslations } from "next-intl";

import { RaceCourseTypes } from "@/core/race/enums";
import { RaceDetail } from "@/core/race/types";
import { getDaysUntilRace, isRegistrationOpen } from "@/core/race/utils";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { joinWithMiddleDot } from "@/util/value-util";

const COURSE_ORDER: string[] = Object.keys(RaceCourseTypes);

const isStandardCourse = (
  course: string,
): course is keyof typeof RaceCourseTypes => course in RaceCourseTypes;

// 대회 표시 문구: D-day("D-5" / "D-DAY" / "종료"), 접수 기간, 코스("5km · 10km · 하프")
export function useRaceFormatter() {
  const t = useTranslations("RaceFormat");
  const tEnums = useTranslations("Enums");

  return useMemo(
    () => ({
      formatDday: (startAt: string, today: Date = new Date()) => {
        const days = getDaysUntilRace(startAt, today);
        return days < 0 ? t("ended") : t("dday", { days });
      },
      formatRegistrationPeriod: (
        race: Pick<RaceDetail, "registrationStatus" | "registrationEndDate">,
      ) =>
        isRegistrationOpen(race) && race.registrationEndDate
          ? t("registrationUntil", {
              date: formatMonthDayWithWeekday(race.registrationEndDate),
            })
          : tEnums(`RaceRegistrationStatus.${race.registrationStatus}`),
      // 정해진 거리는 짧은 순으로 앞에, 클투에 직접 적힌 거리 문구는 그 뒤에 받은 순서대로 둔다
      formatCourses: (courses: string[]) =>
        joinWithMiddleDot(
          ...courses
            .filter(isStandardCourse)
            .sort((a, b) => COURSE_ORDER.indexOf(a) - COURSE_ORDER.indexOf(b))
            .map(course => tEnums(`RaceCourse.${course}`)),
          ...courses.filter(course => !isStandardCourse(course)),
        ),
    }),
    [t, tEnums],
  );
}
