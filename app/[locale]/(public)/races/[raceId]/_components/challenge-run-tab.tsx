import { useState } from "react";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInView } from "react-intersection-observer";

import { ChallengeWeekCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-week-card";
import { CertificationCardShareSheet } from "@/components/challenge/card/certification-card-share-sheet";
import { CertificationDetailDialog } from "@/components/challenge/certification-detail-dialog";
import { CertificationFeedItem } from "@/components/challenge/certification-feed-item";
import { CertificationGrid } from "@/components/challenge/certification-grid";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CheerEmoji } from "@/core/challenge/enums";
import {
  CertificationFeedView,
  ChallengeSummary,
} from "@/core/challenge/types";
import { getCertifyButtonState } from "@/core/challenge/utils";
import { RaceDetail } from "@/core/race/types";
import { useCertifications } from "@/hooks/agent-query/use-certifications";
import { useChallenge } from "@/hooks/agent-query/use-challenge";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { formatHourMinute, formatMonthDayWithWeekday } from "@/util/date-util";
import { cn } from "@/util/other-utils";

interface ChallengeCertifyButtonProps {
  challenge: ChallengeSummary;
  onCertify: () => void;
}

const ChallengeCertifyButton = ({
  challenge,
  onCertify,
}: ChallengeCertifyButtonProps) => {
  const t = useTranslations("ChallengeRun");
  const state = getCertifyButtonState(challenge);
  const { certificationClosedAt } = challenge;

  return (
    <Button
      variant="neon"
      size="lg"
      fontSize="16_bold"
      disabled={state !== "CERTIFIABLE"}
      iconLeft={
        state === "CERTIFIABLE" ? <span aria-hidden="true">📷</span> : undefined
      }
      className={cn(
        "rounded-12 disabled:bg-gray-100",
        (state === "CERTIFIED_TODAY" || state === "WEEK_ACHIEVED") &&
          "disabled:text-white",
      )}
      onClick={onCertify}
    >
      {state === "CLOSED"
        ? t("closed", {
            date: formatMonthDayWithWeekday(certificationClosedAt),
            time: formatHourMinute(certificationClosedAt),
          })
        : t(`certifyButton.${state}`)}
    </Button>
  );
};

const FeedLoadMoreTrigger = ({ onVisible }: { onVisible: () => void }) => {
  const { ref } = useInView({
    rootMargin: "200px",
    onChange: inView => {
      if (inView) onVisible();
    },
  });

  return <div ref={ref} aria-hidden="true" className="h-px" />;
};

interface ChallengeRunTabProps {
  race: RaceDetail;
  requireLogin: (action?: () => void) => void;
}

export const ChallengeRunTab = ({
  race,
  requireLogin,
}: ChallengeRunTabProps) => {
  const t = useTranslations("ChallengeRun");
  const router = useRouter();
  const { isLoggedIn } = useMyProfile();
  const { challenge } = useChallenge(race.id);
  const { certifications, isLoading, hasMore, loadMore, toggleReaction } =
    useCertifications(race.id);
  const [feedView, setFeedView] = useState<CertificationFeedView>("LATEST");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const selected = certifications.find(({ id }) => id === selectedId) ?? null;

  const handleToggleReaction = (certificationId: number, emoji: CheerEmoji) =>
    requireLogin(() => toggleReaction(certificationId, emoji));

  // 로그인 안내 시트가 상세 다이얼로그와 겹치지 않게 먼저 닫는다
  const requireLoginInDetail = (action?: () => void) => {
    if (!isLoggedIn) setSelectedId(null);
    requireLogin(action);
  };

  return (
    <div className="px-5 pb-6 pt-4">
      {challenge && (
        <>
          <ChallengeWeekCard
            challenge={challenge}
            isLoggedIn={isLoggedIn}
            onLogin={() => requireLogin()}
          />

          <div className="mt-4">
            <ChallengeCertifyButton
              challenge={challenge}
              onCertify={() =>
                requireLogin(() => router.push(`/certify?raceId=${race.id}`))
              }
            />
          </div>
        </>
      )}

      {/* 대시보드와 피드 사이 회색 띠(724:37). 탭 좌우 여백까지 채운다 */}
      <div className="-mx-5 mt-4 py-2">
        <div className="h-2 bg-[#f2f3ef]" />
      </div>

      <div className="mt-4 flex items-center justify-between pb-2.5">
        <h3 className="text-title-bold-18">{t("feedTitle")}</h3>
        {/* 누르면 전체보기(그리드), 다시 누르면 최신순. 켜지면 #828282, 꺼지면 #D9D9D9 */}
        <Button
          variant="ghost"
          size={null}
          fontSize={null}
          aria-label={t("feedAllView")}
          aria-pressed={feedView === "ALL"}
          onClick={() =>
            setFeedView(view => (view === "ALL" ? "LATEST" : "ALL"))
          }
          className="-m-2 p-2 text-[#d9d9d9] aria-pressed:text-gray-500"
        >
          <Icons.feedGrid className="size-[13px]" />
        </Button>
      </div>
      {feedView === "ALL" ? (
        <CertificationGrid
          certifications={certifications}
          onSelect={setSelectedId}
        />
      ) : (
        certifications.map(certification => (
          <CertificationFeedItem
            key={certification.id}
            certification={certification}
            onToggleReaction={handleToggleReaction}
            requireLogin={requireLogin}
          />
        ))
      )}
      {/* key 가 바뀌면 다시 관찰한다. 페이지가 붙어도 끝이 화면에 남아 있으면 다음 페이지를 부르기 위해서다 */}
      {hasMore && (
        <FeedLoadMoreTrigger key={certifications.length} onVisible={loadMore} />
      )}
      {!isLoading && certifications.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}

      <CertificationDetailDialog
        certification={selected}
        open={!isShareOpen}
        onClose={() => setSelectedId(null)}
        onShare={() => setIsShareOpen(true)}
        onToggleReaction={emoji =>
          selected &&
          requireLoginInDetail(() => toggleReaction(selected.id, emoji))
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
    </div>
  );
};
