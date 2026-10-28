import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { cn } from "@/util/other-utils";

interface DdayBadgeProps {
  startAt: string;
  className?: string;
}

export const DdayBadge = ({ startAt, className }: DdayBadgeProps) => {
  const { formatDday } = useRaceFormatter();
  return (
    <span
      className={cn(
        "rounded-6 bg-gray-950 px-1.5 py-px text-caption-semibold-11 tabular-nums text-brand-500",
        className,
      )}
    >
      {formatDday(startAt)}
    </span>
  );
};
