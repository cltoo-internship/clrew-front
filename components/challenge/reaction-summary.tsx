import { CheerEmojiTypes } from "@/core/challenge/enums";
import { CertificationReaction } from "@/core/challenge/types";
import { getTopReactions, getTotalReactionCount } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

const TOP_REACTION_LIMIT = 2;

interface ReactionSummaryProps {
  reactions: CertificationReaction[];
  className?: string;
}

// 카드 위에 얹는 응원 요약. 많이 받은 이모지 2개와 전체 응원 수를 보여 준다
export const ReactionSummary = ({
  reactions,
  className,
}: ReactionSummaryProps) => {
  if (reactions.length === 0) return null;

  return (
    <span
      data-reaction-summary
      className={cn(
        "flex items-center gap-[3px] rounded-full bg-[rgba(0,0,0,0.55)] py-[3px] pl-[5px] pr-[7px]",
        className,
      )}
    >
      <span className="flex text-[11px] leading-normal [&>*+*]:ml-[-3px]">
        {getTopReactions(reactions, TOP_REACTION_LIMIT).map(({ emoji }) => (
          <span key={emoji}>{CheerEmojiTypes[emoji].optionLabel}</span>
        ))}
      </span>
      <span className="text-[10px] font-bold tabular-nums text-white">
        {getTotalReactionCount(reactions)}
      </span>
    </span>
  );
};
