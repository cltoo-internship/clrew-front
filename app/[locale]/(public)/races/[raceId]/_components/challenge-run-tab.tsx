import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useInView } from "react-intersection-observer";

import { ChallengeWeekCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-week-card";
import { CertificationFeedItem } from "@/components/challenge/certification-feed-item";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CheerEmoji } from "@/core/challenge/enums";
import { ChallengeSummary } from "@/core/challenge/types";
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
  const {
    certifications,
    totalCount,
    isLoading,
    hasMore,
    loadMore,
    toggleReaction,
  } = useCertifications(race.id);

  const handleToggleReaction = (certificationId: number, emoji: CheerEmoji) =>
    requireLogin(() => toggleReaction(certificationId, emoji));

  return (
    <div className="px-5 pb-6 pt-4">
      {challenge && (
        <>
          <ChallengeWeekCard challenge={challenge} isLoggedIn={isLoggedIn} />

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

      <div className="mt-4 h-px bg-gray-100" />

      <div className="mt-4 flex items-baseline justify-between">
        <h3 className="text-title-bold-18">{t("feedTitle")}</h3>
        <span className="text-body-regular-12 tabular-nums text-gray-500">
          {t("total", { count: totalCount })}
        </span>
      </div>
      {certifications.map(certification => (
        <CertificationFeedItem
          key={certification.id}
          certification={certification}
          onToggleReaction={handleToggleReaction}
          requireLogin={requireLogin}
        />
      ))}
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
    </div>
  );
};
