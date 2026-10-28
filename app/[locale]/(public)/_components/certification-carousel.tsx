import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useHomeCertificationFeed } from "@/hooks/agent-query/use-home-certification-feed";
import { useRelativeTimeFormatter } from "@/hooks/use-relative-time-formatter";

export const CertificationCarousel = () => {
  const t = useTranslations("HomeCarousel");
  const formatRelativeTime = useRelativeTimeFormatter();
  const { feed, isLoading } = useHomeCertificationFeed();

  if (!isLoading && !feed?.certifications.length) return null;

  return (
    <section className="pt-7">
      <div className="mb-3 flex items-baseline justify-between px-5">
        <h2 className="text-title-bold-16">
          {t(feed?.personalized ? "personalizedTitle" : "recommendedTitle")}
        </h2>
        {feed && (
          <span className="text-label-semibold-12 text-gray-500">
            {feed.personalized
              ? t("personalizedCaption")
              : t("recommendedCaption", {
                  raceShortName: feed.recommendedRaceShortName,
                })}
          </span>
        )}
      </div>
      <div className="scrollbar-hide flex gap-3 overflow-x-auto px-5 pb-1">
        {isLoading
          ? Array.from({ length: 3 }, (_, i) => (
              <Skeleton
                key={i}
                className="aspect-[4/5] w-[132px] shrink-0 rounded-[10px] bg-gray-100"
              />
            ))
          : feed?.certifications.map(certification => (
              <Link
                key={certification.id}
                href={`/races/${certification.raceId}?tab=run`}
                className="w-[132px] shrink-0"
              >
                <CertificationCard certification={certification} compact />
                <div className="mt-2 flex items-center gap-1.5">
                  <Avatar
                    name={certification.memberName}
                    className="size-5 text-[9px]"
                  />
                  <span className="flex-1 truncate text-label-semibold-12">
                    {certification.memberName}
                  </span>
                  <span className="text-body-regular-12 text-gray-500">
                    {formatRelativeTime(certification.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
      </div>
    </section>
  );
};
