import { Camera, Check, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChallengeGoalCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-goal-card";
import { CertificationFeedItem } from "@/components/challenge/certification-feed-item";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { CheerEmoji } from "@/core/challenge/enums";
import { RaceDetail } from "@/core/race/types";
import { isRaceEnded } from "@/core/race/utils";
import { useCertifications } from "@/hooks/agent-query/use-certifications";
import { useChallenge } from "@/hooks/agent-query/use-challenge";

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
  const ended = isRaceEnded(race.startAt);
  const { challenge } = useChallenge(race.id);
  const { certifications, isLoading, toggleReaction } = useCertifications(
    race.id,
  );

  const handleToggleReaction = (certificationId: number, emoji: CheerEmoji) =>
    requireLogin(() => toggleReaction(certificationId, emoji));

  return (
    <div className="px-5 pb-6 pt-4">
      {challenge && (
        <ChallengeGoalCard
          challenge={challenge}
          startAt={race.startAt}
          ended={ended}
        />
      )}

      <div className="mt-3">
        {ended ? (
          <Notice icon={Info}>{t("endedNotice")}</Notice>
        ) : challenge?.certifiedByMe ? (
          <Button variant="ink" size="lg" disabled>
            <Check size={18} strokeWidth={2.6} /> {t("certified")}
          </Button>
        ) : (
          <Button
            variant="ink"
            size="lg"
            onClick={() =>
              requireLogin(() => router.push(`/certify?raceId=${race.id}`))
            }
          >
            <Camera size={20} strokeWidth={2.2} /> {t("certify")}
          </Button>
        )}
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <h3 className="text-title-bold-16">{t("feedTitle")}</h3>
        <span className="text-label-semibold-12 text-gray-500">
          {t("latestFirst")}
        </span>
      </div>
      {certifications.map(certification => (
        <CertificationFeedItem
          key={certification.id}
          certification={certification}
          onToggleReaction={handleToggleReaction}
        />
      ))}
      {!isLoading && certifications.length === 0 && (
        <EmptyState
          title={t("emptyTitle")}
          description={t("emptyDescription")}
        />
      )}
    </div>
  );
};
