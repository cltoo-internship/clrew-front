import { ComponentProps } from "react";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { MyChallengeCard } from "@/app/[locale]/(public)/_components/my-challenge-card";
import { CertificationCard } from "@/components/challenge/card/certification-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { trackEventCardClick } from "@/util/event-card-analytics-util";
import { cn } from "@/util/other-utils";

// 카드 크기는 바깥 요소가 정한다. 시안 카드 너비 243px ÷ 콘텐츠 너비 350px
const CARD_WIDTH_CLASS_NAME = "w-[69.43%] shrink-0";

interface CertificationCarouselProps {
  // 참여 중인 챌린지가 있는 회원만 준다. 캐러셀 첫 카드로 내 챌린지 현황을 보여 준다 (H2)
  myChallenge?: ComponentProps<typeof MyChallengeCard>;
}

export const CertificationCarousel = ({
  myChallenge,
}: CertificationCarouselProps) => {
  const t = useTranslations("HomeCarousel");
  const { feed, isLoading } = useHomeCertificationFeed();
  const certifications = feed?.certifications ?? [];
  const slideCount = certifications.length + Number(!!myChallenge);
  const { containerRef, index, handleScroll } =
    useSnapCarouselIndex(slideCount);
  const isPersonalized = !!myChallenge || feed?.personalized;

  if (!isLoading && slideCount === 0) {
    return null;
  }

  return (
    <section className="pt-6">
      <h2 className="mb-3 px-5 text-title-bold-18">
        {t(isPersonalized ? "personalizedTitle" : "recommendedTitle")}
      </h2>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex snap-x snap-mandatory scroll-px-5 gap-2.5 overflow-x-auto overscroll-x-contain px-5"
      >
        {myChallenge && (
          <div className={cn(CARD_WIDTH_CLASS_NAME, "snap-start")}>
            <MyChallengeCard {...myChallenge} />
          </div>
        )}
        {isLoading
          ? Array.from({ length: 2 }, (_, i) => (
              <Skeleton
                key={i}
                className={cn(
                  CARD_WIDTH_CLASS_NAME,
                  "aspect-[4/5] rounded-12 bg-gray-100",
                )}
              />
            ))
          : certifications.map(certification => (
              <Link
                key={certification.id}
                // 내가 달린 대회 카드(H2)는 함께 달려요, 추천 카드(H1 함께 달린 러너들)는 정보 나눠요로 연다
                href={
                  feed?.personalized
                    ? `/races/${certification.raceId}?tab=run`
                    : `/races/${certification.raceId}`
                }
                onClick={() =>
                  trackEventCardClick(certification.raceId, "home")
                }
                className={cn(CARD_WIDTH_CLASS_NAME, "snap-start")}
              >
                <CertificationCard certification={certification} ratio="FEED" />
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="shrink-0 text-[12px] font-bold">
                    {certification.memberName}
                  </span>
                  <span className="truncate text-[11px] text-gray-500">
                    {certification.raceName}
                  </span>
                </div>
              </Link>
            ))}
      </div>
      {slideCount > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {Array.from({ length: slideCount }, (_, dotIndex) => (
            <span
              key={dotIndex}
              data-indicator-dot
              className={cn(
                "h-1.5 rounded-4 transition-all",
                dotIndex === index ? "w-4 bg-gray-950" : "w-1.5 bg-gray-200",
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
};
