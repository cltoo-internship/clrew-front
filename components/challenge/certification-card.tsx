import { useTranslations } from "next-intl";

import { CertificationCardRatioTypes } from "@/core/challenge/legacy-enums";
import {
  CardDecoration,
  CertificationCardData,
} from "@/core/challenge/legacy-types";
import {
  formatDistance,
  formatDuration,
  formatPace,
} from "@/core/challenge/utils";
import { dateToYmdStr, formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

// 카드가 그려지는 너비에 맞춰 글자와 여백이 함께 줄고 늘도록 컨테이너 너비 단위(cqw)를 쓴다
const SCALE = {
  pad: "p-[6.5cqw]",
  small: "text-[4.5cqw]",
  body: "text-[5.5cqw]",
  big: "text-[16cqw]",
};
interface CardDecorationViewProps {
  decoration: Pick<CardDecoration, "kind" | "text">;
  className?: string;
  style?: React.CSSProperties;
}

export const CardDecorationView = ({
  decoration,
  className,
  style,
}: CardDecorationViewProps) =>
  decoration.kind === "BUBBLE" ? (
    <span
      style={style}
      className={cn(
        "whitespace-nowrap rounded-full border-2 border-gray-950 bg-white px-[5cqw] py-[2.5cqw] text-[5.5cqw] font-bold text-gray-950",
        className,
      )}
    >
      {decoration.text}
    </span>
  ) : (
    <span style={style} className={cn("text-[13cqw] leading-none", className)}>
      {decoration.text}
    </span>
  );

interface CertificationCardProps {
  certification: CertificationCardData;
  className?: string;
}

export const CertificationCard = ({
  certification,
  className,
}: CertificationCardProps) => {
  const t = useTranslations("CertificationCard");
  const { card, imageUrl, distanceKm, durationSeconds, runDate } =
    certification;
  const pace = formatPace(distanceKm, durationSeconds);
  const duration = formatDuration(durationSeconds);
  const distance = formatDistance(distanceKm);
  const record = [`${distance}km`, duration, pace && `${pace}/km`]
    .filter(Boolean)
    .join(" · ");
  const datedRecord = [
    formatMonthDayWithWeekday(runDate),
    duration,
    pace && `${pace}/km`,
  ]
    .filter(Boolean)
    .join(" · ");
  const succeeded = distanceKm >= certification.missionDistanceKm;

  const photo = imageUrl ? (
    <img
      src={imageUrl}
      alt=""
      className="absolute inset-0 size-full object-cover"
    />
  ) : null;

  const content = {
    PHOTO: (
      <div
        className={cn(
          "relative flex size-full flex-col bg-gray-800 text-white",
          SCALE.pad,
        )}
      >
        {photo}
        {imageUrl && (
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.2),rgba(0,0,0,0)_35%,rgba(0,0,0,0.6))]" />
        )}
        {card.showRaceName && (
          <span
            className={cn(
              "relative self-start rounded-4 bg-gray-950 px-1.5 py-0.5 font-semibold",
              SCALE.small,
            )}
          >
            {certification.raceShortName}
          </span>
        )}
        <div className="flex-1" />
        {card.showRecord && (
          <div
            className={cn("relative font-semibold tabular-nums", SCALE.body)}
          >
            <p className="font-bold">{certification.memberName}</p>
            <p>{record}</p>
          </div>
        )}
      </div>
    ),
    NEON: (
      <div
        className={cn(
          "flex size-full flex-col bg-brand-500 text-gray-950",
          SCALE.pad,
        )}
      >
        <p className={cn("font-extrabold", SCALE.small)}>
          Together, CLRUNNERS!
        </p>
        {card.showRaceName && (
          <p className={cn("font-semibold", SCALE.small)}>
            {certification.raceShortName}
          </p>
        )}
        <div className="flex-1" />
        <p
          className={cn(
            "font-extrabold tabular-nums leading-none tracking-[-0.03em]",
            SCALE.big,
          )}
        >
          {distance} km
        </p>
        {card.showRecord && (
          <p className={cn("mt-2 font-semibold tabular-nums", SCALE.body)}>
            {datedRecord}
          </p>
        )}
        <div className="flex-1" />
      </div>
    ),
    RECEIPT: (
      <div className={cn("flex size-full bg-brand-500", SCALE.pad)}>
        <div
          className={cn(
            "flex flex-1 flex-col gap-[2.5cqw] bg-white p-[5cqw] font-mono tabular-nums text-gray-950",
            SCALE.small,
          )}
        >
          <p className="text-center font-bold">CLRUNNERS RUN RECEIPT</p>
          <p className="text-center text-gray-500">
            {dateToYmdStr(new Date(runDate), ".")}
          </p>
          <div className="border-t border-dashed border-gray-300" />
          {card.showRaceName && (
            <p className="flex justify-between">
              <span>{t("race")}</span>
              <span className="truncate pl-2">
                {certification.raceShortName}
              </span>
            </p>
          )}
          {card.showRecord && (
            <>
              <p className="flex justify-between">
                <span>{t("distance")}</span>
                <span>{distance} km</span>
              </p>
              <p className="flex justify-between">
                <span>{t("duration")}</span>
                <span>{duration}</span>
              </p>
              <p className="flex justify-between">
                <span>{t("pace")}</span>
                <span>{pace} /km</span>
              </p>
            </>
          )}
          <div className="flex-1" />
          <div className="border-t border-dashed border-gray-300" />
          <p className="flex justify-between font-bold">
            <span>{t("challenge")}</span>
            <span>
              {t("mission", { distanceKm: certification.missionDistanceKm })}{" "}
              {succeeded ? "✓" : "−"}
            </span>
          </p>
        </div>
      </div>
    ),
    RUN_PASS: (
      <div
        className={cn(
          "flex size-full flex-col bg-gray-950 text-white",
          SCALE.pad,
        )}
      >
        <p
          className={cn(
            "font-extrabold tracking-[0.2em] text-brand-500",
            SCALE.small,
          )}
        >
          RUN PASS
        </p>
        {card.showRaceName && (
          <p className={cn("mt-1 font-bold", SCALE.body)}>
            {certification.raceShortName}
          </p>
        )}
        <div className="my-auto border-t border-dashed border-gray-600" />
        <p
          className={cn(
            "font-extrabold tabular-nums leading-none text-brand-500",
            SCALE.big,
          )}
        >
          {distance}
          <span className={SCALE.body}> km</span>
        </p>
        {card.showRecord && (
          <p className={cn("mt-2 tabular-nums text-gray-300", SCALE.small)}>
            {datedRecord}
          </p>
        )}
      </div>
    ),
    POLAROID: (
      <div
        className={cn(
          "flex size-full flex-col border border-gray-100 bg-white text-gray-950",
          SCALE.pad,
        )}
      >
        <div className="relative flex-1 overflow-hidden bg-gray-100">
          {photo}
        </div>
        <div className="flex items-end justify-between pt-[5cqw] tabular-nums">
          {card.showRecord && (
            <span className={cn("font-extrabold", SCALE.body)}>
              {distance} km
            </span>
          )}
          {card.showRaceName && (
            <span className={cn("text-gray-500", SCALE.small)}>
              {certification.raceShortName}
            </span>
          )}
        </div>
      </div>
    ),
    MINIMAL: (
      <div
        className={cn(
          "flex size-full flex-col border border-gray-100 bg-white text-gray-950",
          SCALE.pad,
        )}
      >
        {card.showRaceName && (
          <p className={cn("text-gray-500", SCALE.small)}>
            {certification.raceShortName}
          </p>
        )}
        <div className="flex-1" />
        <p
          className={cn("font-extrabold tabular-nums leading-none", SCALE.big)}
        >
          {distance}
        </p>
        <p className={cn("font-semibold", SCALE.body)}>km</p>
        {card.showRecord && (
          <p className={cn("mt-2 tabular-nums text-gray-500", SCALE.small)}>
            {datedRecord}
          </p>
        )}
      </div>
    ),
  }[card.template];

  // cqw 는 가장 가까운 "조상" 컨테이너 기준이라, 바깥 div 를 컨테이너로 두고 모서리는 안쪽 div 에 준다.
  // 피그마 인증카드 모서리는 카드 너비의 약 4.1% 다 (228px 카드 → 9.4px)
  return (
    <div
      className={cn(
        "relative w-full [container-type:inline-size]",
        CertificationCardRatioTypes[card.ratio].aspectClassName,
        className,
      )}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[4.1cqw]">
        {content}
        {card.decorations.map((decoration, index) => (
          <CardDecorationView
            key={index}
            decoration={decoration}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${decoration.x}%`, top: `${decoration.y}%` }}
          />
        ))}
      </div>
    </div>
  );
};
