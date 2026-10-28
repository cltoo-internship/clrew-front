import { useTranslations } from "next-intl";

import { Icons } from "@/components/icons";
import { CertificationTemplate } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import {
  formatDistance,
  formatDuration,
  formatPace,
} from "@/core/challenge/utils";
import { formatMonthDay } from "@/util/date-util";
import { cn } from "@/util/other-utils";

const TEMPLATE_STYLES: Record<
  CertificationTemplate,
  { card: string; accent: string; ring: string }
> = {
  TRACK: {
    card: "bg-gray-950 text-white",
    accent: "text-brand-500",
    ring: "text-[rgba(255,255,255,0.18)]",
  },
  LIME: {
    card: "bg-brand-500 text-gray-950",
    accent: "text-gray-950",
    ring: "text-[rgba(2,2,2,0.16)]",
  },
  PAPER: {
    card: "bg-gray-25 text-gray-950",
    accent: "text-gray-950",
    ring: "text-[rgba(2,2,2,0.12)]",
  },
};

export type CertificationCardData = Pick<
  Certification,
  | "raceShortName"
  | "missionDistanceKm"
  | "memberName"
  | "imageUrl"
  | "template"
  | "runDate"
  | "distanceKm"
  | "durationSeconds"
>;

interface CertificationCardProps {
  certification: CertificationCardData;
  compact?: boolean;
  showRace?: boolean;
  className?: string;
}

export const CertificationCard = ({
  certification,
  compact = false,
  showRace = true,
  className,
}: CertificationCardProps) => {
  const t = useTranslations("CertificationCard");
  const { imageUrl, template, distanceKm, durationSeconds } = certification;
  const style = TEMPLATE_STYLES[template];
  const progress = Math.min(distanceKm / certification.missionDistanceKm, 1);
  const pace = formatPace(distanceKm, durationSeconds);

  return (
    <div
      className={cn(
        "relative flex aspect-[4/5] flex-col overflow-hidden",
        compact ? "rounded-[10px] p-2.5" : "rounded-16 p-4",
        imageUrl ? "bg-gray-800 text-white" : style.card,
        className,
      )}
    >
      {imageUrl ? (
        <>
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.25),rgba(0,0,0,0)_30%,rgba(0,0,0,0.6))]" />
        </>
      ) : (
        <Icons.track
          progress={progress}
          ringClassName={style.ring}
          accentClassName={style.accent}
          className={cn(
            "absolute w-[48%]",
            compact ? "right-2.5 top-2.5" : "right-4 top-4",
          )}
        />
      )}

      {showRace && (
        <div
          className={cn(
            "relative font-bold leading-[1.3]",
            compact ? "text-[8px]" : "text-[11.5px]",
            !imageUrl && ["max-w-[46%]", style.accent],
          )}
        >
          {certification.raceShortName}
          <div className="font-medium tabular-nums opacity-80">
            {t("runDate", { date: formatMonthDay(certification.runDate) })}
          </div>
        </div>
      )}

      <div className="flex-1" />

      <div
        className={cn(
          "relative tabular-nums",
          imageUrl && "[text-shadow:0_1px_6px_rgba(0,0,0,0.45)]",
        )}
      >
        <div
          className={cn(
            "font-extrabold leading-none tracking-[-0.03em]",
            compact ? "text-[25px]" : "text-[40px]",
          )}
        >
          {formatDistance(distanceKm)}
          <span
            className={cn(
              "ml-[3px] font-bold",
              compact ? "text-[9px]" : "text-[15px]",
            )}
          >
            km
          </span>
        </div>
        <div
          className={cn(
            "flex font-semibold",
            compact
              ? "mt-1 gap-1.5 text-[9px]"
              : "mt-1.5 gap-2.5 text-[13.5px]",
          )}
        >
          <span>{formatDuration(durationSeconds)}</span>
          {pace && <span>{pace}/km</span>}
        </div>
        {!compact && (
          <div className="mt-2.5 flex justify-between text-[11px] opacity-75">
            <span>{certification.memberName}</span>
            <span className="font-extrabold">CLRUNNERS!</span>
          </div>
        )}
      </div>
    </div>
  );
};
