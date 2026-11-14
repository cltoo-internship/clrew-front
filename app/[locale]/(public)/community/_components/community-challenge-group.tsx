import { useState } from "react";

import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  CommunityCertificationCarousel,
  CommunityCertificationCarouselSkeleton,
} from "@/app/[locale]/(public)/community/_components/community-certification-carousel";
import { CommunityRaceHeader } from "@/app/[locale]/(public)/community/_components/community-race-header";
import { CertificationCardShareSheet } from "@/components/challenge/card/certification-card-share-sheet";
import { CertificationDetailDialog } from "@/components/challenge/certification-detail-dialog";
import { Button } from "@/components/ui/button";
import { BookmarkedRaceChallenge } from "@/core/challenge/types";
import { getCurrentWeekCertifyState } from "@/core/challenge/utils";
import { useCertifications } from "@/hooks/agent-query/use-certifications";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useRequireLogin } from "@/hooks/use-require-login";
import { LoginPromptTrigger, trackEvent } from "@/util/analytics-util";

// 이벤트당 최신 인증카드 최대 5장(E5-2'')
const CAROUSEL_SIZE = 5;

interface CommunityChallengeGroupProps {
  group: BookmarkedRaceChallenge;
  // 참여하지 않은 이벤트는 내 인증 현황과 인증 버튼을 보여 주지 않는다
  participating?: boolean;
}

// 함께 달려요(E5-2''): 이벤트마다 이번 주 미션 · 내 인증 · 인증 버튼과 최근 인증카드 캐러셀.
// 이벤트마다 버튼이 있어 이 화면에는 떠 있는 인증 버튼(FAB)을 두지 않는다.
// 오늘 인증했으면 [오늘 인증 완료 ›] 로 내 인증카드를 연다
export const CommunityChallengeGroup = ({
  group: { raceId, name, startAt, currentWeek },
  participating = true,
}: CommunityChallengeGroupProps) => {
  const t = useTranslations("CommunityHome");
  const tLogin = useTranslations("LoginSheet");
  const { isLoggedIn } = useMyProfile();
  const requireLogin = useRequireLogin(tLogin("reason"));
  const { certifications, isLoading, toggleReaction } = useCertifications(
    raceId,
    CAROUSEL_SIZE,
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const selected = certifications.find(({ id }) => id === selectedId) ?? null;

  // 로그인 안내 시트가 상세 다이얼로그와 겹치지 않게 먼저 닫는다
  const requireLoginInDetail = (
    action?: () => void,
    trigger?: LoginPromptTrigger,
  ) => {
    if (!isLoggedIn) setSelectedId(null);
    requireLogin(action, trigger);
  };
  const state = getCurrentWeekCertifyState(currentWeek);
  // 누른 탭과 같은 탭이 열리고, 이벤트 상세 탭 바에서 [커뮤니티] 를 활성으로 유지한다
  const runTabHref = `/races/${raceId}?tab=run&from=community`;

  const renderCertifyStatus = () => {
    if (!participating) return null;
    if (state === "CERTIFIABLE") {
      return (
        <Button
          asChild
          variant="ink"
          size={null}
          fontSize={null}
          className="h-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold leading-normal"
        >
          <Link
            href={`/certify?raceId=${raceId}`}
            onClick={() =>
              trackEvent("certify_entry", { source: "E5", event_id: raceId })
            }
          >
            {t(`certifyButton.${state}`)}
          </Link>
        </Button>
      );
    }
    if (state === "CERTIFIED_TODAY" && currentWeek.todayCertificationId) {
      return (
        <Link
          href={`/my/certifications/${currentWeek.todayCertificationId}`}
          className="flex shrink-0 items-center gap-0.5 text-caption-regular-11 font-medium text-gray-400"
        >
          <Check size={12} aria-hidden="true" />
          {t(`certifyButton.${state}`)}
          <ChevronRight size={12} aria-hidden="true" />
        </Link>
      );
    }
    return (
      <span className="flex shrink-0 items-center gap-0.5 text-caption-regular-11 font-medium text-gray-400">
        <Check size={12} aria-hidden="true" />
        {t(`certifyButton.${state}`)}
      </span>
    );
  };

  return (
    <section className="flex flex-col gap-3 pb-[22px] pt-[18px]">
      <div className="flex flex-col gap-1.5 px-5">
        <CommunityRaceHeader
          raceId={raceId}
          name={name}
          startAt={startAt}
          moreHref={runTabHref}
        />
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-body-regular-12 text-gray-500">
            {participating
              ? t("missionSummary", {
                  week: currentWeek.weekNumber,
                  mission: currentWeek.missionTitle,
                  count: currentWeek.myCertificationCount,
                  required: currentWeek.requiredCount,
                })
              : t("missionLabel", {
                  week: currentWeek.weekNumber,
                  mission: currentWeek.missionTitle,
                })}
          </p>
          {renderCertifyStatus()}
        </div>
      </div>
      {isLoading && certifications.length === 0 && (
        <CommunityCertificationCarouselSkeleton />
      )}
      {certifications.length > 0 && (
        <CommunityCertificationCarousel
          raceId={raceId}
          certifications={certifications}
          onSelect={setSelectedId}
          href={runTabHref}
        />
      )}
      <CertificationDetailDialog
        certification={selected}
        open={!isShareOpen}
        onClose={() => setSelectedId(null)}
        onShare={() => setIsShareOpen(true)}
        onToggleReaction={emoji =>
          selected &&
          requireLoginInDetail(
            () => toggleReaction(selected.id, emoji),
            "cheer",
          )
        }
        requireLogin={requireLoginInDetail}
      />
      {selected?.mine && (
        <CertificationCardShareSheet
          open={isShareOpen}
          onOpenChange={setIsShareOpen}
          certification={selected}
        />
      )}
    </section>
  );
};
