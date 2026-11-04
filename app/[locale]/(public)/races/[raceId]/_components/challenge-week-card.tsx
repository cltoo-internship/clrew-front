import { ReactNode } from "react";

import { useTranslations } from "next-intl";

import { Icons } from "@/components/icons";
import { Card } from "@/components/ui/card";
import {
  ChallengePreviousWeek,
  ChallengeSummary,
  ChallengeWeek,
} from "@/core/challenge/types";
import {
  getCertifyButtonState,
  getWeekProgressKey,
} from "@/core/challenge/utils";
import { formatHourMinute, formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

const bold = (chunks: ReactNode) => <b className="font-bold">{chunks}</b>;
const boldWhite = (chunks: ReactNode) => (
  <b className="font-bold text-white">{chunks}</b>
);
const lineBreak = () => <br />;

const WeekChip = ({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) => (
  <span
    className={cn(
      "self-start rounded-full px-1.5 py-px text-caption-regular-11 font-medium",
      className,
    )}
  >
    {children}
  </span>
);

const WeekBolts = ({
  week: { requiredCount, myCertificationCount },
  filledClassName,
}: {
  week: ChallengeWeek;
  filledClassName: string;
}) => (
  <div aria-hidden="true" className="flex shrink-0 gap-[1.69px]">
    {Array.from({ length: requiredCount }, (_, index) => (
      <Icons.cardBolt
        key={index}
        className={cn(
          "w-9",
          index < myCertificationCount ? filledClassName : "text-[#d9d9d9]",
        )}
      />
    ))}
  </div>
);

const CardDivider = () => <div className="mx-[3px] h-px bg-[#3a3a3a]" />;

const PeriodFigure = ({
  startDate,
  endDate,
  className,
}: {
  startDate: string;
  endDate: string;
  className?: string;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <div className={cn("flex flex-col gap-0.5", className)}>
      <p className="text-body-medium-12 text-gray-300">{t("period")}</p>
      <p className="text-title-bold-18 text-white">
        {`${formatMonthDayWithWeekday(startDate)}-${formatMonthDayWithWeekday(
          endDate,
        )}`}
      </p>
    </div>
  );
};

const CardFigures = ({
  countLabel,
  count,
  startDate,
  endDate,
}: {
  countLabel: string;
  count: number;
  startDate: string;
  endDate: string;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <div className="flex items-start">
      <div className="flex w-[45%] shrink-0 flex-col gap-0.5">
        <p className="text-body-medium-12 text-gray-300">{countLabel}</p>
        <p className="text-title-bold-20 text-white">
          {t("peopleCount", { count })}
        </p>
      </div>
      <PeriodFigure
        startDate={startDate}
        endDate={endDate}
        className="min-w-0 flex-1"
      />
    </div>
  );
};

const CardNotice = ({ children }: { children: ReactNode }) => (
  <p className="text-caption-regular-11 font-medium text-white">{children}</p>
);

const MissionCard = ({
  week,
  isLoggedIn,
}: {
  week: ChallengeWeek;
  isLoggedIn: boolean;
}) => {
  const t = useTranslations("ChallengeWeekCard");
  const { requiredCount, myCertificationCount } = week;

  return (
    <Card asChild tone="dark" className="flex w-full flex-col gap-3.5">
      <section>
        <div className="flex flex-col gap-0.5">
          <WeekChip className="bg-gray-800 text-gray-300">
            {t("weekLabel", { week: week.weekNumber })}
          </WeekChip>
          <h3 className="text-title-bold-22 text-brand-500">
            {week.missionTitle}
          </h3>
          <p className="text-body-regular-12 text-gray-300">
            {week.missionDescription}
          </p>
        </div>

        {isLoggedIn && (
          <div className="flex items-start gap-3.5 pt-[5px]">
            <WeekBolts week={week} filledClassName="text-brand-500" />
            <div>
              <p className="text-label-medium-14">
                {t("weekProgress", {
                  count: myCertificationCount,
                  required: requiredCount,
                })}
              </p>
              <p className="text-body-regular-12 text-gray-300">
                {getWeekProgressKey(week) === "oneMore"
                  ? t("cheerOneMore")
                  : t("cheerRemaining", {
                      remaining: requiredCount - myCertificationCount,
                    })}
              </p>
            </div>
          </div>
        )}

        {/* 비로그인이면 내 인증 현황이 빠져 지난 주차 카드보다 낮다. 아래 줄은 카드 바닥에 맞춘다 */}
        <div className="mt-auto flex flex-col gap-3.5">
          <CardDivider />
          <p className="text-body-regular-12 text-gray-300">
            {t.rich("weekStats", {
              todayCount: week.todayCertifiedCount,
              achievedCount: week.weekAchievedCount,
              b: boldWhite,
            })}
          </p>
        </div>
      </section>
    </Card>
  );
};

const AchievedCard = ({ week }: { week: ChallengeWeek }) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <Card asChild tone="brand" className="flex w-full flex-col gap-3.5">
      <section>
        <WeekChip className="bg-gray-950 text-white">
          {t("achievedLabel", { week: week.weekNumber })}
        </WeekChip>
        <div className="flex flex-col gap-0.5">
          <h3 className="text-title-bold-22">{t("achievedTitle")}</h3>
          <p className="text-body-regular-12 text-gray-700">
            {t("achievedDescription")}
          </p>
        </div>

        <div className="flex items-center gap-3.5 pt-[5px]">
          <WeekBolts week={week} filledClassName="text-gray-950" />
          <p className="text-label-medium-14">
            {t("achievedProgress", {
              count: week.myCertificationCount,
              required: week.requiredCount,
            })}
          </p>
        </div>

        <CardDivider />

        <p className="text-body-regular-12 text-gray-700">
          {t.rich("achievedStats", {
            mission: week.missionTitle,
            achievedCount: week.weekAchievedCount,
            b: bold,
          })}
        </p>
      </section>
    </Card>
  );
};

const PreviousWeekCard = ({
  previousWeek,
  currentWeekNumber,
  certificationClosedAt,
}: {
  previousWeek: ChallengePreviousWeek;
  currentWeekNumber: number;
  certificationClosedAt: string;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <Card asChild className="flex w-full flex-col gap-3 bg-gray-500">
      <section>
        <p className="text-body-medium-12 text-gray-300">
          {t("previousLabel", { week: previousWeek.weekNumber })}
        </p>
        <h3 className="text-title-bold-22 text-gray-950">
          {previousWeek.missionTitle}
        </h3>
        <CardFigures
          countLabel={t("previousCount")}
          count={previousWeek.certifiedCount}
          startDate={previousWeek.startDate}
          endDate={previousWeek.endDate}
        />
        <CardNotice>
          {t.rich("previousNotice", {
            date: formatMonthDayWithWeekday(previousWeek.endDate),
            time: formatHourMinute(certificationClosedAt),
            week: previousWeek.weekNumber,
            currentWeek: currentWeekNumber,
            br: lineBreak,
          })}
        </CardNotice>
      </section>
    </Card>
  );
};

const ClosedCard = ({
  challenge: { startDate, endDate, certificationClosedAt, finalCertifiedCount },
}: {
  challenge: ChallengeSummary;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <Card asChild tone="dark" className="flex flex-col gap-3">
      <section>
        <p className="text-body-medium-12 text-gray-300">{t("missionLabel")}</p>
        <h3 className="text-title-bold-22 text-brand-500">
          {t("closedTitle")}
        </h3>
        <CardFigures
          countLabel={t("closedCount")}
          count={finalCertifiedCount}
          startDate={startDate}
          endDate={endDate}
        />
        <CardNotice>
          {t.rich("closedNotice", {
            date: formatMonthDayWithWeekday(certificationClosedAt),
            time: formatHourMinute(certificationClosedAt),
            br: lineBreak,
          })}
        </CardNotice>
      </section>
    </Card>
  );
};

const BeforeStartCard = ({
  challenge: { startDate, endDate },
}: {
  challenge: ChallengeSummary;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <Card asChild tone="dark" className="flex flex-col gap-3">
      <section>
        <p className="text-body-medium-12 text-gray-300">{t("missionLabel")}</p>
        <h3 className="text-title-bold-22 text-brand-500">
          {t("beforeStartTitle", {
            date: formatMonthDayWithWeekday(startDate),
          })}
        </h3>
        <PeriodFigure startDate={startDate} endDate={endDate} />
        <CardNotice>{t("beforeStartNotice")}</CardNotice>
      </section>
    </Card>
  );
};

interface ChallengeWeekCardProps {
  challenge: ChallengeSummary;
  isLoggedIn: boolean;
}

export const ChallengeWeekCard = ({
  challenge,
  isLoggedIn,
}: ChallengeWeekCardProps) => {
  const { currentWeek, previousWeek, certificationClosedAt } = challenge;
  const state = getCertifyButtonState(challenge);

  if (state === "CLOSED") return <ClosedCard challenge={challenge} />;
  if (state === "BEFORE_START")
    return <BeforeStartCard challenge={challenge} />;
  // 기기 날짜와 서버 날짜가 어긋나면 진행 중인데 이번 주 값이 없을 수 있다
  if (!currentWeek) return null;

  const weekCard =
    state === "WEEK_ACHIEVED" ? (
      <AchievedCard week={currentWeek} />
    ) : (
      <MissionCard week={currentWeek} isLoggedIn={isLoggedIn} />
    );

  if (!previousWeek) return weekCard;

  // 왼쪽으로 밀면 지난 주차 카드가 나온다. 탭의 좌우 여백까지 넘겨 다음 장이 화면 밖에 있게 한다
  return (
    <div className="scrollbar-hide -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto overscroll-x-contain px-5">
      <div className="flex w-full shrink-0 snap-start">{weekCard}</div>
      <div className="flex w-full shrink-0 snap-start">
        <PreviousWeekCard
          previousWeek={previousWeek}
          currentWeekNumber={currentWeek.weekNumber}
          certificationClosedAt={certificationClosedAt}
        />
      </div>
    </div>
  );
};
