import { useState } from "react";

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
import { getChallengePhase } from "@/core/challenge/utils";
import { RaceDetail } from "@/core/race/types";
import { useCertifications } from "@/hooks/agent-query/use-certifications";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { LoginPromptTrigger, trackEvent } from "@/util/analytics-util";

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
  // 탭 바의 인증 FAB 도 같은 값을 쓰므로 페이지에서 한 번 받아 넘긴다
  challenge: ChallengeSummary | null;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
}

export const ChallengeRunTab = ({
  race,
  challenge,
  requireLogin,
}: ChallengeRunTabProps) => {
  const t = useTranslations("ChallengeRun");
  const { isLoggedIn } = useMyProfile();
  const { certifications, isLoading, hasMore, loadMore, toggleReaction } =
    useCertifications(race.id);
  const [feedView, setFeedView] = useState<CertificationFeedView>("LATEST");
  // 인증이 마감된 대회(E7)는 지난 피드를 최신순으로 열람만 하므로 보기 토글을 두지 않는다
  const closed = !!challenge && getChallengePhase(challenge) === "CLOSED";
  const visibleFeedView = closed ? "LATEST" : feedView;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const selected = certifications.find(({ id }) => id === selectedId) ?? null;

  const handleToggleReaction = (certificationId: number, emoji: CheerEmoji) =>
    requireLogin(() => toggleReaction(certificationId, emoji), "cheer");

  // 로그인 안내 시트가 상세 다이얼로그와 겹치지 않게 먼저 닫는다
  const requireLoginInDetail = (
    action?: () => void,
    trigger?: LoginPromptTrigger,
  ) => {
    if (!isLoggedIn) setSelectedId(null);
    requireLogin(action, trigger);
  };

  const toggleFeedView = () => {
    const next = feedView === "ALL" ? "LATEST" : "ALL";
    trackEvent("feed_view_mode", { mode: next, event_id: race.id });
    setFeedView(next);
  };

  // 아래 여백은 탭 바 위에 떠 있는 인증 FAB(46px + 위 간격 26px)에 마지막 피드가 가리지 않게 둔다
  return (
    <div className="px-5 pb-[88px] pt-4">
      {challenge && (
        <ChallengeWeekCard
          challenge={challenge}
          isLoggedIn={isLoggedIn}
          onLogin={() => requireLogin(undefined, "certify")}
        />
      )}

      {/* 대시보드와 피드 사이 회색 띠(724:37). 탭 좌우 여백까지 채운다 */}
      <div className="-mx-5 mt-4 py-2">
        <div className="h-2 bg-[#f2f3ef]" />
      </div>

      <div className="mt-4 flex items-center justify-between pb-2.5">
        <h3 className="text-title-bold-18">{t("feedTitle")}</h3>
        {/* 누르면 전체보기(그리드), 다시 누르면 최신순. 켜지면 #828282, 꺼지면 #D9D9D9 */}
        {!closed && (
          <Button
            variant="ghost"
            size={null}
            fontSize={null}
            aria-label={t("feedAllView")}
            aria-pressed={feedView === "ALL"}
            onClick={toggleFeedView}
            className="-m-2 p-2 text-[#d9d9d9] aria-pressed:text-gray-500"
          >
            <Icons.feedGrid className="size-[13px]" />
          </Button>
        )}
      </div>
      {visibleFeedView === "ALL" ? (
        <CertificationGrid
          certifications={certifications}
          onSelect={setSelectedId}
        />
      ) : (
        certifications.map(certification => (
          <CertificationFeedItem
            key={certification.id}
            certification={certification}
            onSelect={setSelectedId}
            onToggleReaction={handleToggleReaction}
            requireLogin={requireLogin}
            readOnly={closed}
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
          requireLoginInDetail(
            () => toggleReaction(selected.id, emoji),
            "cheer",
          )
        }
        requireLogin={requireLoginInDetail}
        readOnly={closed}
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
