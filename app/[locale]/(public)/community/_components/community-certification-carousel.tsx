import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { CheerEmojiTypes } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { getTopReactions, getTotalReactionCount } from "@/core/challenge/utils";
import { trackEventCardClick } from "@/util/event-card-analytics-util";

const SKELETON_CARD_COUNT = 3;

export const CommunityCertificationCarouselSkeleton = () => (
  <div aria-hidden="true" className="flex gap-2.5 overflow-x-hidden px-5">
    {Array.from({ length: SKELETON_CARD_COUNT }, (_, i) => (
      <div key={i} className="flex w-[132px] shrink-0 flex-col gap-1.5">
        <Skeleton className="aspect-[4/5] rounded-12 bg-gray-100" />
        <span className="flex items-center gap-[5px]">
          <Skeleton className="size-5 rounded-full bg-gray-100" />
          <Skeleton className="h-3.5 w-14 bg-gray-100" />
        </span>
      </div>
    ))}
  </div>
);

interface CommunityCertificationCarouselProps {
  raceId: number;
  certifications: Certification[];
  // 카드를 누르면 인증카드 상세를 연다
  onSelect: (certificationId: number) => void;
  // [전체 보기] 는 이벤트 상세 함께 달려요 탭으로 간다
  href: string;
}

// 아래 줄에 많이 받은 응원 이모지 2개와 전체 응원 수를 보여 준다
const TOP_REACTION_COUNT = 2;

// 함께 달려요(E5-2''): 이벤트별 최근 인증카드를 가로로 넘겨 보고, 끝에 [전체 보기 ›] 를 둔다
export const CommunityCertificationCarousel = ({
  raceId,
  certifications,
  onSelect,
  href,
}: CommunityCertificationCarouselProps) => {
  const t = useTranslations("CommunityHome");
  const trackCardClick = () => trackEventCardClick(raceId, "community");

  return (
    <div className="scrollbar-hide flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5">
      {certifications.map(certification => {
        const { id, memberName, reactions } = certification;
        const topReactions = getTopReactions(reactions, TOP_REACTION_COUNT);

        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-label={t("openCertification", { name: memberName ?? "" })}
            className="flex w-[132px] shrink-0 snap-start flex-col gap-1.5 text-left"
          >
            <CertificationCard
              certification={certification}
              ratio="FEED"
              className="overflow-hidden rounded-12"
            />
            <span className="flex items-center justify-between gap-1">
              <span className="flex min-w-0 items-center gap-[5px]">
                <Avatar name={memberName ?? null} size={20} />
                <span className="truncate text-body-medium-12 text-gray-950">
                  {memberName}
                </span>
              </span>
              {topReactions.length > 0 && (
                <span className="shrink-0 text-caption-regular-11 tabular-nums text-gray-500">
                  {topReactions
                    .map(({ emoji }) => CheerEmojiTypes[emoji].optionLabel)
                    .join("")}{" "}
                  {getTotalReactionCount(reactions)}
                </span>
              )}
            </span>
          </button>
        );
      })}
      <Link
        href={href}
        onClick={trackCardClick}
        className="flex h-[165px] w-24 shrink-0 snap-start items-center justify-center rounded-12 border border-gray-100 text-body-medium-12 text-gray-500"
      >
        {t("viewAll")}
        <ChevronRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
};
