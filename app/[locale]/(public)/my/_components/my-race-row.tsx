import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { Tag } from "@/components/ui/tag";
import { isRaceEnded } from "@/core/race/utils";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

interface MyRaceRowProps {
  href: string;
  name: string;
  startAt: string;
  certificationCount?: number;
  onClick?: () => void;
}

export const MyRaceRow = ({
  href,
  name,
  startAt,
  certificationCount,
  onClick,
}: MyRaceRowProps) => {
  const t = useTranslations("My");
  const ended = isRaceEnded(startAt);
  return (
    <Link href={href} onClick={onClick} className="flex items-center gap-3 py-3">
      {ended ? (
        <Tag className="h-auto px-1.5 py-px text-caption-semibold-11 text-gray-600">
          {t("ended")}
        </Tag>
      ) : (
        <DdayBadge startAt={startAt} />
      )}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-title-semibold-14",
            ended && "text-gray-500",
          )}
        >
          {name}
        </span>
        <span className="text-body-regular-12 tabular-nums text-gray-500">
          {formatMonthDayWithWeekday(startAt)}
          {certificationCount !== undefined &&
            ` · ${t("myCertificationCount", { count: certificationCount })}`}
        </span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-gray-400" />
    </Link>
  );
};
