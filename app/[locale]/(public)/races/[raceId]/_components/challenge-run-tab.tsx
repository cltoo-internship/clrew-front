import { Camera, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { ChallengeGoalCard } from "@/app/[locale]/(public)/races/[raceId]/_components/challenge-goal-card";
import { CertificationFeedItem } from "@/components/challenge/certification-feed-item";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CheerEmoji } from "@/core/challenge/enums";
import { isCertificationClosed } from "@/core/challenge/utils";
import { RaceDetail } from "@/core/race/types";
import { useCertifications } from "@/hooks/agent-query/use-certifications";
import { useChallenge } from "@/hooks/agent-query/use-challenge";
import { formatHourMinute, formatMonthDayWithWeekday } from "@/util/date-util";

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
  const { challenge } = useChallenge(race.id);
  const { certifications, totalCount, isLoading, toggleReaction } =
    useCertifications(race.id);
  const closed =
    !!challenge && isCertificationClosed(challenge.certificationClosedAt);

  const handleToggleReaction = (certificationId: number, emoji: CheerEmoji) =>
    requireLogin(() => toggleReaction(certificationId, emoji));

  return (
    <div className="px-5 pb-6 pt-4">
      {challenge && (
        <>
          <ChallengeGoalCard challenge={challenge} closed={closed} />

          <div className="mt-3">
            {closed ? (
              <Button variant="secondary" size="md" fontSize="16_bold" disabled>
                {t("closed", {
                  date: formatMonthDayWithWeekday(
                    challenge.certificationClosedAt,
                  ),
                  time: formatHourMinute(challenge.certificationClosedAt),
                })}
              </Button>
            ) : challenge.certifiedByMe ? (
              <Button variant="ink" size="md" fontSize="16_bold" disabled>
                <Check size={18} strokeWidth={2.6} /> {t("certified")}
              </Button>
            ) : (
              <Button
                variant="ink"
                size="md"
                fontSize="16_bold"
                onClick={() =>
                  requireLogin(() => router.push(`/certify?raceId=${race.id}`))
                }
              >
                <Camera size={18} strokeWidth={2.2} /> {t("certify")}
              </Button>
            )}
          </div>
        </>
      )}

      <div className="mt-6 flex items-baseline justify-between">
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
