import { DdayBadge } from "@/components/race/dday-badge";
import { Tag } from "@/components/ui/tag";
import { isRaceEnded } from "@/core/race/utils";

interface CommunityRaceOptionLabelProps {
  name: string;
  startAt: string;
  endedLabel: string;
}

// 이벤트 선택 시트(E5-5 · E5-1-3 · 챌린지 선택)의 개별 이벤트 한 줄: D-day 또는 [종료] 배지 + 대회명
export const CommunityRaceOptionLabel = ({
  name,
  startAt,
  endedLabel,
}: CommunityRaceOptionLabelProps) => (
  <>
    {isRaceEnded(startAt) ? (
      <Tag size="sm" className="bg-[#e6e6e6] px-1.5 font-bold text-[#6b6c66]">
        {endedLabel}
      </Tag>
    ) : (
      <DdayBadge startAt={startAt} />
    )}
    <span className="min-w-0 flex-1 truncate text-left">{name}</span>
  </>
);
