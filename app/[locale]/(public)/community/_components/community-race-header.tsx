import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import { trackEventCardClick } from "@/util/event-card-analytics-util";

interface CommunityRaceHeaderProps {
  raceId: number;
  name: string;
  startAt: string;
  // 누른 탭과 같은 탭이 열린 이벤트 상세로 간다
  moreHref: string;
}

// 커뮤니티 탭의 관심 이벤트 묶음 머리줄: D-day · 이벤트명 · 더보기
export const CommunityRaceHeader = ({
  raceId,
  name,
  startAt,
  moreHref,
}: CommunityRaceHeaderProps) => {
  const t = useTranslations("CommunityHome");

  return (
    <div className="flex items-center gap-2">
      <DdayBadge startAt={startAt} className="shrink-0" />
      <h2 className="min-w-0 flex-1 truncate text-title-bold-16 leading-[1.4]">
        {name}
      </h2>
      <Link
        href={moreHref}
        onClick={() => trackEventCardClick(raceId, "community")}
        className="flex shrink-0 items-center text-label-regular-13 text-gray-500"
      >
        {t("more")}
        <ChevronRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
};
