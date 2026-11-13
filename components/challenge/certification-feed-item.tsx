import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { CheerReactions } from "@/components/challenge/cheer-reactions";
import { Avatar } from "@/components/ui/avatar";
import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { LoginPromptTrigger } from "@/util/analytics-util";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface CertificationFeedItemProps {
  certification: Certification;
  onToggleReaction: (certificationId: number, emoji: CheerEmoji) => void;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
  readOnly?: boolean;
}

export const CertificationFeedItem = ({
  certification,
  onToggleReaction,
  requireLogin,
  readOnly,
}: CertificationFeedItemProps) => {
  const t = useTranslations("CertificationFeedItem");
  const { memberName, reactions, firstReactorName, reactorCount } =
    certification;

  return (
    <article className="py-4">
      <div className="mb-3 flex items-center gap-2">
        <Avatar
          name={memberName ?? null}
          className="size-8 text-title-semibold-14 font-bold text-gray-950"
        />
        <span className="min-w-0 flex-1 truncate text-title-semibold-14 font-bold">
          {memberName}
        </span>
        <span className="shrink-0 text-body-regular-12 tabular-nums text-gray-500">
          {t("runDate", {
            date: formatMonthDayWithWeekday(certification.runDate),
          })}
        </span>
      </div>
      <CertificationCard certification={certification} ratio="FEED" />
      <div className="mt-3">
        <CheerReactions
          reactions={reactions}
          firstReactorName={firstReactorName}
          reactorCount={reactorCount}
          onToggle={emoji => onToggleReaction(certification.id, emoji)}
          requireLogin={requireLogin}
          readOnly={readOnly}
        />
      </div>
    </article>
  );
};
