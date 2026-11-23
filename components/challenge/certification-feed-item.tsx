import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { CheerReactions } from "@/components/challenge/cheer-reactions";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { LoginPromptTrigger } from "@/util/analytics-util";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface CertificationFeedItemProps {
  certification: Certification;
  // 카드를 누르면 상세(CertificationDetailDialog)를 연다
  onSelect: (certificationId: number) => void;
  onToggleReaction: (certificationId: number, emoji: CheerEmoji) => void;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
  readOnly?: boolean;
}

export const CertificationFeedItem = ({
  certification,
  onSelect,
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
        <Avatar name={memberName ?? null} size={32} />
        <span className="min-w-0 flex-1 truncate text-title-semibold-14 font-bold">
          {memberName}
        </span>
        <span className="shrink-0 text-body-regular-12 tabular-nums text-gray-500">
          {t("runDate", {
            date: formatMonthDayWithWeekday(certification.runDate),
          })}
        </span>
      </div>
      <Button
        variant="ghost"
        size={null}
        fontSize={null}
        aria-label={t("openDetail", { name: memberName ?? "" })}
        onClick={() => onSelect(certification.id)}
        className="block w-full whitespace-normal text-left"
      >
        <CertificationCard certification={certification} ratio="FEED" />
      </Button>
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
