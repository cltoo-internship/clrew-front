import { useCallback } from "react";

import { useTranslations } from "next-intl";

import {
  formatMonthDay,
  getSafeDayDifference,
  toValidDate,
} from "@/util/date-util";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

// 작성 시각 → "방금" / "12분 전" / "3시간 전" / "어제" / "3일 전" / "10.20"
export function useRelativeTimeFormatter() {
  const t = useTranslations("RelativeTime");

  return useCallback(
    (dateLike: string | Date, now: Date = new Date()) => {
      const d = toValidDate(dateLike);
      if (!d) return "";

      const elapsed = now.getTime() - d.getTime();
      if (elapsed < MINUTE_MS) return t("justNow");
      if (elapsed < HOUR_MS) {
        return t("minutesAgo", { count: Math.floor(elapsed / MINUTE_MS) });
      }

      const days = getSafeDayDifference(d, now);
      if (days === 0) {
        return t("hoursAgo", { count: Math.floor(elapsed / HOUR_MS) });
      }
      if (days === 1) return t("yesterday");
      if (days < 7) return t("daysAgo", { count: days });
      return formatMonthDay(d);
    },
    [t],
  );
}
