"use client";

import { useState } from "react";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { MyCertification } from "@/core/challenge/types";
import {
  dateToYmdStr,
  getMonthCalendarDays,
  KO_DAYS,
  pad2,
} from "@/util/date-util";
import { cn } from "@/util/other-utils";

// 그날 성공한 챌린지가 있으면 초록 점, 거리 미달만 있으면 회색 점
export const RunningCalendar = ({
  certifications,
}: {
  certifications: MyCertification[];
}) => {
  const t = useTranslations("RunningCalendar");
  const today = new Date();
  const [month, setMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const todayYmd = dateToYmdStr(today);

  const succeededByDate = new Map<string, boolean>();
  certifications.forEach(c =>
    succeededByDate.set(
      c.runDate,
      !!succeededByDate.get(c.runDate) || c.results.some(r => r.succeeded),
    ),
  );

  const moveMonth = (delta: number) =>
    setMonth(new Date(year, monthIndex + delta, 1));

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-title-bold-18">{t("title")}</h2>
        <div className="flex items-center text-title-semibold-14 tabular-nums">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("prevMonth")}
            onClick={() => moveMonth(-1)}
          >
            <ChevronLeft size={16} />
          </Button>
          {year}.{pad2(monthIndex + 1)}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("nextMonth")}
            onClick={() => moveMonth(1)}
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center tabular-nums">
        {KO_DAYS.map((day, index) => (
          <span
            key={day}
            className={cn(
              "pb-2 text-body-regular-12 text-gray-500",
              index === 0 && "text-red-500",
            )}
          >
            {day}
          </span>
        ))}
        {getMonthCalendarDays(year, monthIndex).map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />;
          const ymd = dateToYmdStr(new Date(year, monthIndex, day));
          const succeeded = succeededByDate.get(ymd);
          return (
            <span key={ymd} className="flex h-11 flex-col items-center gap-1">
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full text-body-regular-14",
                  succeeded !== undefined && "font-bold",
                  ymd === todayYmd && "bg-gray-950 text-white",
                )}
              >
                {day}
              </span>
              {succeeded !== undefined && (
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    succeeded ? "bg-brand-500" : "bg-gray-300",
                  )}
                />
              )}
            </span>
          );
        })}
      </div>

      <div className="mt-2 flex gap-3 text-body-regular-12 text-gray-500">
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-brand-500" />
          {t("success")}
        </span>
        <span className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-gray-300" />
          {t("shortfall")}
        </span>
      </div>
    </section>
  );
};
