import { ReactNode } from "react";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { CommunityRaceHeader } from "@/app/[locale]/(public)/community/_components/community-race-header";
import { AvatarStack } from "@/components/ui/avatar-stack";
import { Button } from "@/components/ui/button";
import { BookmarkedRaceChallenge } from "@/core/challenge/types";
import { getCurrentWeekCertifyState } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

const bold = (chunks: ReactNode) => (
  <b className="font-bold text-gray-950">{chunks}</b>
);

const PILL_CLASS_NAME =
  "h-auto shrink-0 rounded-full px-4 py-[9px] text-[13px] leading-[1.4]";

interface CommunityChallengeGroupProps {
  group: BookmarkedRaceChallenge;
  // 참여하지 않은 이벤트는 내 인증 현황과 인증 버튼 대신 [구경하기 ›] 를 보여 준다
  participating?: boolean;
}

// 함께 달려요(E5-2): 관심 이벤트마다 이번 주 미션, 내 인증, 오늘 인증 인원과 인증 버튼.
// 이벤트마다 버튼이 있어 이 화면에는 떠 있는 인증 버튼(FAB)을 두지 않는다.
// 오늘 인증했으면 [오늘 인증 완료 ›] 로 내 인증카드를 열고, 나머지 상태는 문구만 보여 주는 비활성 버튼이다
export const CommunityChallengeGroup = ({
  group: { raceId, name, startAt, currentWeek },
  participating = true,
}: CommunityChallengeGroupProps) => {
  const t = useTranslations("CommunityHome");
  const state = getCurrentWeekCertifyState(currentWeek);

  return (
    <section className="flex flex-col gap-3 px-5 pb-6 pt-5">
      <CommunityRaceHeader
        name={name}
        startAt={startAt}
        // 함께 달려요 탭으로 열고, 이벤트 상세 탭 바에서 [커뮤니티] 를 활성으로 유지한다
        moreHref={`/races/${raceId}?tab=run&from=community`}
      />
      <div className="flex flex-col gap-0.5">
        <p className="text-body-regular-12 leading-[1.4] text-[#6b6c66]">
          {participating
            ? t("weekSummary", {
                week: currentWeek.weekNumber,
                count: currentWeek.myCertificationCount,
                required: currentWeek.requiredCount,
              })
            : t("weekLabel", { week: currentWeek.weekNumber })}
        </p>
        <p className="text-title-bold-16 leading-[1.4]">
          {currentWeek.missionTitle}
        </p>
      </div>
      {/* 좁은 화면에서 버튼이 넘치면 오른쪽 아래로 내려간다 */}
      <div className="flex flex-wrap items-center gap-2">
        <AvatarStack members={currentWeek.todayCertifiedMembers} />
        {/* 아바타는 최근 4명까지만 오므로 인원 수는 todayCertifiedCount 로 그린다 */}
        <p className="text-body-regular-12 leading-[1.4] text-[#5f605a]">
          {t.rich("todayCertified", {
            count: currentWeek.todayCertifiedCount,
            b: bold,
          })}
        </p>
        <div className="ml-auto">
          {!participating ? (
            <Link
              href={`/races/${raceId}?tab=run&from=community`}
              className="flex items-center text-label-semibold-13 text-gray-600"
            >
              {t("browse")}
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          ) : state === "CERTIFIABLE" ? (
            <Button
              asChild
              variant="ink"
              size={null}
              fontSize={null}
              className={cn(PILL_CLASS_NAME, "font-bold")}
            >
              <Link href={`/certify?raceId=${raceId}`}>
                {t(`certifyButton.${state}`)}
              </Link>
            </Button>
          ) : state === "CERTIFIED_TODAY" &&
            currentWeek.todayCertificationId ? (
            // 오늘 올린 내 인증카드 상세(M1-2-2)로 간다
            <Button
              asChild
              variant="ghost"
              size={null}
              fontSize={null}
              className={cn(
                PILL_CLASS_NAME,
                "gap-0.5 bg-[#f2f3ef] pr-3 font-medium text-[#6b6c66]",
              )}
            >
              <Link
                href={`/my/certifications/${currentWeek.todayCertificationId}`}
              >
                {t(`certifyButton.${state}`)}
                <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <Button
              variant="ghost"
              size={null}
              fontSize={null}
              disabled
              className={cn(
                PILL_CLASS_NAME,
                "bg-[#f2f3ef] font-medium text-[#6b6c66] disabled:bg-[#f2f3ef] disabled:text-[#6b6c66]",
              )}
            >
              {t(`certifyButton.${state}`)}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};
