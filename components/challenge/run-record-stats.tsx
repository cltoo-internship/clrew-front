import { useTranslations } from "next-intl";

import {
  formatDistance,
  formatDuration,
  formatPace,
} from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

interface RunRecordStatsProps {
  distanceKm: number;
  durationSeconds: number;
  className?: string;
}

export const RunRecordStats = ({
  distanceKm,
  durationSeconds,
  className,
}: RunRecordStatsProps) => {
  const t = useTranslations("RunRecord");
  const stats = [
    { label: t("distance"), value: `${formatDistance(distanceKm)} km` },
    { label: t("duration"), value: formatDuration(durationSeconds) },
    {
      label: t("pace"),
      value: `${formatPace(distanceKm, durationSeconds)}/km`,
    },
  ];

  return (
    <dl className={cn("grid grid-cols-3 gap-2", className)}>
      {stats.map(({ label, value }) => (
        <div key={label}>
          <dt className="text-body-regular-12 text-gray-500">{label}</dt>
          <dd className="text-title-bold-16 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
