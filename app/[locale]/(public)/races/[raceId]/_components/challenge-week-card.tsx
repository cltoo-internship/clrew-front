import { ReactNode } from "react";

import { useTranslations } from "next-intl";

import { Icons } from "@/components/icons";
import { AvatarStack } from "@/components/ui/avatar-stack";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CHALLENGE_WEEK_COUNT,
  ChallengePreviousWeek,
  ChallengeSummary,
  ChallengeWeek,
} from "@/core/challenge/types";
import { getCertifyButtonState, getWeekCheerKey } from "@/core/challenge/utils";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import {
  formatHourMinute,
  formatMonthDay,
  formatMonthDayWithWeekday,
} from "@/util/date-util";
import { cn } from "@/util/other-utils";

// 시안의 기간 표기. 예: 10.19~10.25
const formatPeriod = (startDate: string, endDate: string) =>
  `${formatMonthDay(startDate)}~${formatMonthDay(endDate)}`;

// 타일 높이는 시안의 101px 를 최소값으로 둔다. 320px 같은 좁은 화면에서는 문구가 줄바꿈돼 더 길어진다
// 대시보드 카드(E4 763:1556, 지난 주차 729:1063). 크기·색은 시안 그대로다
const DashboardCard = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <Card
    asChild
    padding="none"
    className={cn(
      "flex w-full flex-col gap-[7px] bg-[#fbfbfb] p-[15px]",
      className,
    )}
  >
    <section>{children}</section>
  </Card>
);

const DashboardHeader = ({
  chip,
  chipClassName,
  aside,
}: {
  chip: string;
  chipClassName: string;
  aside?: string;
}) => (
  <div className="flex items-center gap-[7px]">
    <span
      className={cn(
        "rounded-full px-[5px] py-px text-caption-regular-11 font-medium leading-normal",
        chipClassName,
      )}
    >
      {chip}
    </span>
    {aside && (
      <p className="ml-auto w-[108px] shrink-0 text-right text-[8px] text-gray-300">
        {aside}
      </p>
    )}
  </div>
);

const DashboardTile = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={cn(
      "flex min-h-[101px] min-w-0 flex-1 flex-col rounded-12 bg-gray-100 px-4 py-3.5",
      className,
    )}
  >
    {children}
  </div>
);

const TileLabel = ({ children }: { children: ReactNode }) => (
  <p className="text-caption-regular-11 leading-[1.4] text-[#6b6c66]">
    {children}
  </p>
);

const WeekBolts = ({
  requiredCount,
  filledCount,
}: {
  requiredCount: number;
  filledCount: number;
}) => (
  <div aria-hidden="true" className="flex gap-px pb-1.5 pt-2">
    {Array.from({ length: requiredCount }, (_, index) => (
      <Icons.cardBolt
        key={index}
        className={cn(
          "w-[21.33px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]",
          index < filledCount ? "text-brand-500" : "text-gray-300",
        )}
      />
    ))}
  </div>
);

const MyWeekTile = ({
  week,
  isLoggedIn,
  achieved,
  onLogin,
}: {
  week: ChallengeWeek;
  isLoggedIn: boolean;
  achieved: boolean;
  onLogin: () => void;
}) => {
  const t = useTranslations("ChallengeWeekCard");
  const { requiredCount, myCertificationCount } = week;
  const cheerKey = getWeekCheerKey(week);

  return (
    <DashboardTile>
      <TileLabel>{t("myWeekLabel")}</TileLabel>
      <WeekBolts
        requiredCount={requiredCount}
        filledCount={isLoggedIn ? myCertificationCount : 0}
      />
      {isLoggedIn ? (
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="whitespace-nowrap text-body-medium-16 leading-[1.4] text-[#1e1f1b]">
            {t("weekProgress", {
              count: myCertificationCount,
              required: requiredCount,
            })}
          </span>
          {!achieved && (
            <span className="text-[9px] leading-[1.4] text-[#5f605a]">
              {cheerKey === "notStarted"
                ? t("cheerNotStarted")
                : cheerKey === "oneMore"
                ? t("cheerOneMore")
                : t("cheerRemaining", {
                    remaining: requiredCount - myCertificationCount,
                  })}
            </span>
          )}
        </p>
      ) : (
        <p className="text-caption-regular-11 leading-[1.4] text-[#5f605a]">
          {t.rich("loginToCertify", {
            login: chunks => (
              <Button
                variant="ghost"
                size={null}
                fontSize={null}
                onClick={onLogin}
                className="inline rounded-none font-bold underline"
              >
                {chunks}
              </Button>
            ),
          })}
        </p>
      )}
    </DashboardTile>
  );
};

const WeekAchievedTile = ({
  week,
  achieved,
}: {
  week: ChallengeWeek;
  achieved: boolean;
}) => {
  const t = useTranslations("ChallengeWeekCard");
  // 8주차 다음은 없으므로 "9주차도" 대신 다음 챌린지를 권한다
  const isLastWeek = week.weekNumber >= CHALLENGE_WEEK_COUNT;

  return (
    <DashboardTile className="justify-center">
      <div className="flex flex-col gap-0.5">
        <TileLabel>{t("weekAchievedLabel")}</TileLabel>
        <p className="text-[22px] font-medium leading-[1.4] text-[#1e1f1b]">
          {t("peopleCount", { count: week.weekAchievedCount })}
        </p>
        {achieved ? (
          <p className="text-[10px] font-medium leading-normal text-gray-800">
            {isLastWeek
              ? t("achievedLastWeek")
              : t("achievedNext", { week: week.weekNumber + 1 })}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-x-[4.54px] gap-y-0.5">
            <AvatarStack members={week.todayCertifiedMembers} size="sm" />
            {/* 아바타는 최근 4명까지만 오므로 인원 수는 todayCertifiedCount 로 그린다 */}
            <p className="whitespace-nowrap text-[7.95px] font-medium leading-normal text-gray-800">
              {t("todayCertified", { count: week.todayCertifiedCount })}
            </p>
          </div>
        )}
      </div>
    </DashboardTile>
  );
};

const CurrentWeekCard = ({
  week,
  isLoggedIn,
  achieved,
  onLogin,
}: {
  week: ChallengeWeek;
  isLoggedIn: boolean;
  achieved: boolean;
  onLogin: () => void;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <DashboardCard>
      {/* 성공하면 미션 제목 자리에 성공 문구가 오고, 미션 제목은 오른쪽 위에 작게 남긴다 */}
      <DashboardHeader
        chip={t("weekLabel", { week: week.weekNumber })}
        chipClassName={cn(
          "bg-[#3a3a3a]",
          achieved ? "text-brand-500" : "text-white",
        )}
        aside={achieved ? week.missionTitle : undefined}
      />
      <div className="flex flex-col gap-1">
        <h3 className="text-title-bold-20 text-gray-950">
          {achieved ? t("achievedTitle") : week.missionTitle}
        </h3>
        <p className="text-body-regular-12 text-gray-600">
          {achieved ? t("achievedDescription") : week.missionDescription}
        </p>
      </div>
      <div className="flex gap-2 pt-1">
        <MyWeekTile
          week={week}
          isLoggedIn={isLoggedIn}
          achieved={achieved}
          onLogin={onLogin}
        />
        <WeekAchievedTile week={week} achieved={achieved} />
      </div>
    </DashboardCard>
  );
};

const PreviousWeekCard = ({
  previousWeek,
  certificationClosedAt,
}: {
  previousWeek: ChallengePreviousWeek;
  certificationClosedAt: string;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <DashboardCard className="gap-[9px] bg-white py-2">
      <DashboardHeader
        chip={t("previousLabel")}
        chipClassName="bg-[#e0e0e0] text-white"
        aside={formatPeriod(previousWeek.startDate, previousWeek.endDate)}
      />
      <div className="flex flex-col gap-1">
        <h3 className="text-title-bold-20 text-gray-400">
          {previousWeek.missionTitle}
        </h3>
        <p className="text-caption-regular-11 text-gray-600">
          {previousWeek.missionDescription}
        </p>
      </div>
      <div className="flex min-h-[101px] flex-col justify-center rounded-12 bg-gray-25 px-4 py-3.5 text-gray-500">
        <p className="text-caption-regular-11 leading-[1.4]">
          {t("previousCount")}
        </p>
        <p className="text-[22px] font-medium leading-[1.4]">
          {t("peopleCount", { count: previousWeek.certifiedCount })}
        </p>
        <p className="text-[10px] font-medium leading-normal">
          {t("previousNotice", {
            date: formatMonthDayWithWeekday(previousWeek.endDate),
            time: formatHourMinute(certificationClosedAt),
            week: previousWeek.weekNumber,
          })}
        </p>
      </div>
    </DashboardCard>
  );
};

// 페이지 인디케이터(729:875). 지금 장은 길게 그린다
const PageIndicator = ({ count, index }: { count: number; index: number }) => (
  <div aria-hidden="true" className="mt-4 flex justify-center gap-1.5">
    {Array.from({ length: count }, (_, dotIndex) => (
      <span
        key={dotIndex}
        data-indicator-dot
        data-active={dotIndex === index}
        className={cn(
          "h-1.5 rounded-[3px] transition-[width]",
          dotIndex === index ? "w-4 bg-gray-950" : "w-1.5 bg-gray-200",
        )}
      />
    ))}
  </div>
);

// 카드 순서는 [지난 주, 이번 주]이고, 들어올 때마다 이번 주(마지막 장)부터 보여 준다
const WeekCarousel = ({ slides }: { slides: ReactNode[] }) => {
  const { containerRef, index, handleScroll } = useSnapCarouselIndex(
    slides.length,
    slides.length - 1,
  );

  return (
    <>
      {/* 탭의 좌우 여백까지 넘겨 옆 장이 화면 밖에 있게 한다 */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto overscroll-x-contain px-5"
      >
        {slides.map((slide, slideIndex) => (
          <div key={slideIndex} className="flex w-full shrink-0 snap-start">
            {slide}
          </div>
        ))}
      </div>
      <PageIndicator count={slides.length} index={index} />
    </>
  );
};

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

const CardNotice = ({ children }: { children: ReactNode }) => (
  <p className="text-caption-regular-11 font-medium text-white">{children}</p>
);

// 인증이 마감된 대회(E7, 740:1194). 지난 주차 내역은 보여 주지 않고 최종 결과만 남긴다
const ClosedCard = ({
  challenge: { startDate, endDate, certificationClosedAt, finalCertifiedCount },
}: {
  challenge: ChallengeSummary;
}) => {
  const t = useTranslations("ChallengeWeekCard");

  return (
    <DashboardCard className="gap-[13px] bg-white py-2">
      <DashboardHeader
        chip={t("closedLabel", { count: CHALLENGE_WEEK_COUNT })}
        chipClassName="bg-[#e0e0e0] text-white"
        aside={formatPeriod(startDate, endDate)}
      />
      <div className="flex flex-col gap-1">
        <h3 className="text-title-bold-20 text-gray-400">{t("closedTitle")}</h3>
        <p className="text-caption-regular-11 text-gray-600">
          {t("closedDescription")}
        </p>
      </div>
      <div className="flex min-h-[101px] flex-col justify-center rounded-12 bg-gray-300 px-4 py-3.5 text-white">
        <p className="text-caption-regular-11 leading-[1.4]">
          {t("closedCount")}
        </p>
        <p className="text-[22px] font-medium leading-[1.4]">
          {t("peopleCount", { count: finalCertifiedCount })}
        </p>
        <p className="text-caption-regular-11 font-medium leading-normal">
          {t("closedNotice", {
            date: formatMonthDayWithWeekday(certificationClosedAt),
            time: formatHourMinute(certificationClosedAt),
          })}
        </p>
      </div>
      {/* 시안의 한 장짜리 인디케이터. 넘길 장이 없어 회색으로만 둔다 */}
      <span
        aria-hidden="true"
        className="mx-auto h-1.5 w-4 rounded-[3px] bg-gray-200"
      />
    </DashboardCard>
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
  // 비로그인 "로그인 후 인증할 수 있어요" 의 [로그인]. 로그인 안내(V0)를 띄운다
  onLogin: () => void;
}

export const ChallengeWeekCard = ({
  challenge,
  isLoggedIn,
  onLogin,
}: ChallengeWeekCardProps) => {
  const { currentWeek, previousWeek, certificationClosedAt } = challenge;
  const state = getCertifyButtonState(challenge);

  if (state === "CLOSED") return <ClosedCard challenge={challenge} />;
  if (state === "BEFORE_START")
    return <BeforeStartCard challenge={challenge} />;
  // 기기 날짜와 서버 날짜가 어긋나면 진행 중인데 이번 주 값이 없을 수 있다
  if (!currentWeek) return null;

  const weekCard = (
    <CurrentWeekCard
      week={currentWeek}
      isLoggedIn={isLoggedIn}
      achieved={state === "WEEK_ACHIEVED"}
      onLogin={onLogin}
    />
  );

  if (!previousWeek) return weekCard;

  return (
    <WeekCarousel
      slides={[
        <PreviousWeekCard
          key="previous"
          previousWeek={previousWeek}
          certificationClosedAt={certificationClosedAt}
        />,
        weekCard,
      ]}
    />
  );
};
