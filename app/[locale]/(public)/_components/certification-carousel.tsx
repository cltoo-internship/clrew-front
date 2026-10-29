import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";

const CARD_CLASS_NAME = "aspect-[260/168] w-3/5 shrink-0";

export const CertificationCarousel = () => {
  const t = useTranslations("HomeCarousel");
  const { feed, isLoading } = useHomeCertificationFeed();

  if (!isLoading && !feed?.certifications.length) return null;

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
      <div className="scrollbar-hide flex snap-x gap-3 overflow-x-auto px-5 pb-1">
        {isLoading
          ? Array.from({ length: 2 }, (_, i) => (
              <Skeleton
                key={i}
                className={`${CARD_CLASS_NAME} rounded-16 bg-gray-100`}
              />
            ))
          : feed?.certifications.map(certification => (
              <Link
                key={certification.id}
                href={`/races/${certification.raceId}?tab=run`}
                className="snap-start"
              >
                <CertificationCard
                  certification={certification}
                  className={CARD_CLASS_NAME}
                />
              </Link>
            ))}
      </div>
    </section>
  );
};
