import { Camera, Zap } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeCertifyButtonState } from "@/core/challenge/types";
import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { trackEvent } from "@/util/analytics-util";
import { cn } from "@/util/other-utils";
import { trackEventCardClick } from "@/util/event-card-analytics-util";

// 카드 크기는 바깥 요소가 정한다. 시안 카드 너비 243px ÷ 콘텐츠 너비 350px
const CARD_WIDTH_CLASS_NAME = "w-[69.43%] shrink-0";

interface CertificationCarouselProps {
  // 참여 중인 챌린지가 있는 회원만 준다. 인증카드가 하나도 없을 때 첫 인증을 유도한다
  firstCertifyState?: HomeCertifyButtonState;
}

const FirstCertifyPrompt = ({ state }: { state: HomeCertifyButtonState }) => {
  const t = useTranslations("HomeCarousel");
  return (
    <section className="px-5 pt-6">
      <h2 className="mb-3 text-title-bold-18">{t("personalizedTitle")}</h2>
      <div className="flex flex-col items-center rounded-12 bg-gray-25 px-5 py-8 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-gray-950 text-brand-500">
          <Zap size={20} fill="currentColor" />
        </span>
        <p className="mt-3 text-title-semibold-16">{t("emptyTitle")}</p>
        <p className="mt-1 whitespace-pre-line text-body-regular-14 text-gray-500">
          {t(
            state === "CERTIFIED_TODAY"
              ? "emptyCertifiedToday"
              : "emptyDescription",
          )}
        </p>
        {state === "CERTIFIABLE" && (
          <Button
            asChild
            variant="neon"
            size="md"
            fontSize="16_bold"
            className="mt-4 rounded-12"
          >
            <Link
              href="/certify"
              onClick={() => trackEvent("certify_entry", { source: "H2-2" })}
            >
              <Camera size={18} />
              {t("emptyCertify")}
            </Link>
          </Button>
        )}
      </div>
    </section>
  );
};

export const CertificationCarousel = ({
  firstCertifyState,
}: CertificationCarouselProps) => {
  const t = useTranslations("HomeCarousel");
  const { feed, isLoading } = useHomeCertificationFeed();
  const certifications = feed?.certifications ?? [];
  const { containerRef, index, handleScroll } = useSnapCarouselIndex(
    certifications.length,
  );

  if (!isLoading && certifications.length === 0) {
    return firstCertifyState ? (
      <FirstCertifyPrompt state={firstCertifyState} />
    ) : null;
  }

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
                onClick={() =>
                  trackEventCardClick(certification.raceId, "home")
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
