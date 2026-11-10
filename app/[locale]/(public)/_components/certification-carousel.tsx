import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { cn } from "@/util/other-utils";

// 카드 크기는 바깥 요소가 정한다. 시안 카드 너비 243px ÷ 콘텐츠 너비 350px
const CARD_WIDTH_CLASS_NAME = "w-[69.43%] shrink-0";

export const CertificationCarousel = () => {
  const t = useTranslations("HomeCarousel");
  const { feed, isLoading } = useHomeCertificationFeed();
  const certifications = feed?.certifications ?? [];
  const { containerRef, index, handleScroll } = useSnapCarouselIndex(
    certifications.length,
  );

  if (!isLoading && certifications.length === 0) return null;

  return (
    <section className="pt-6">
      <div className="mb-3 flex items-baseline justify-between px-5">
        <h2 className="text-title-bold-18">
          {t(feed?.personalized ? "personalizedTitle" : "recommendedTitle")}
        </h2>
        <span className="text-body-regular-12 text-gray-500">
          {t(feed?.personalized ? "personalizedCaption" : "recommendedCaption")}
        </span>
      </div>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5"
      >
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
                className={cn(CARD_WIDTH_CLASS_NAME, "snap-start")}
              >
                <CertificationCard certification={certification} ratio="FEED" />
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="shrink-0 text-[13px] font-bold">
                    {certification.memberName}
                  </span>
                  <span className="truncate text-body-regular-12 text-gray-500">
                    {certification.raceName}
                  </span>
                </div>
              </Link>
            ))}
      </div>
      {certifications.length > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {certifications.map(({ id }, dotIndex) => (
            <span
              key={id}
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
