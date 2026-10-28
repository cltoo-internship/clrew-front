import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { CheerReactions } from "@/components/challenge/cheer-reactions";
import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";

interface CertificationFeedItemProps {
  certification: Certification;
  onToggleReaction: (certificationId: number, emoji: CheerEmoji) => void;
}

export const CertificationFeedItem = ({
  certification,
  onToggleReaction,
}: CertificationFeedItemProps) => {
  const t = useTranslations("CertificationFeedItem");
  const formatRelativeTime = useRelativeTimeFormatter();
  return (
    <article className="border-t border-gray-50 py-4">
      <div className="mb-2.5 flex items-center gap-2">
        <Avatar name={certification.memberName} />
        <span className="text-title-semibold-14">
          {certification.memberName}
        </span>
        {certification.mine && <Tag>{t("me")}</Tag>}
        <span className="ml-auto text-body-regular-12 tabular-nums text-gray-500">
          {formatRelativeTime(certification.createdAt)}
        </span>
      </div>
      <CertificationCard
        certification={certification}
        showRace={false}
        className="aspect-[4/3]"
      />
      <div className="mt-3">
        <CheerReactions
          reactions={certification.reactions}
          onToggle={emoji => onToggleReaction(certification.id, emoji)}
        />
      </div>
    </article>
  );
};
