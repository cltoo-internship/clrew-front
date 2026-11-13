import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeCertifyButtonState } from "@/core/challenge/types";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { trackEvent } from "@/util/analytics-util";
import { trackEventCardClick } from "@/util/event-card-analytics-util";
import { cn } from "@/util/other-utils";

const CERTIFY_BUTTON_CLASS_NAME =
  "rounded-12 disabled:bg-gray-100 disabled:text-white";

// 어두운 카드 위 보조 버튼 (오늘 인증 완료, 챌린지 구경하기)
const OUTLINE_BUTTON_CLASS_NAME =
  "rounded-12 border border-brand-500 text-brand-500";

interface CertifyButtonProps {
  state: HomeCertifyButtonState;
  // 오늘 올린 내 인증. 있으면 [오늘 인증 완료] 를 눌러 그 인증카드 상세(M1-2-2)로 간다
  todayCertificationId?: number;
}

const CertifyButton = ({ state, todayCertificationId }: CertifyButtonProps) => {
  const t = useTranslations("MyRaces");

  if (state === "CERTIFIABLE") {
    return (
      <Button
        asChild
        variant="neon"
        size="md"
        fontSize="16_bold"
        className={CERTIFY_BUTTON_CLASS_NAME}
      >
        <Link
          href="/certify"
          onClick={() => trackEvent("certify_entry", { source: "H2" })}
        >
          {t(`certifyButton.${state}`)}
        </Link>
      </Button>
    );
  }

  if (state === "CERTIFIED_TODAY" && todayCertificationId) {
    return (
      <Button
        asChild
        variant="ghost"
        size="md"
        fontSize="16_bold"
        className={OUTLINE_BUTTON_CLASS_NAME}
      >
        <Link href={`/my/certifications/${todayCertificationId}`}>
          {t(`certifyButton.${state}`)}
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant="neon"
      size="md"
      fontSize="16_bold"
      disabled
      className={CERTIFY_BUTTON_CLASS_NAME}
    >
      {t(`certifyButton.${state}`)}
    </Button>
  );
};

const DdayBadge = ({ children }: { children: string }) => (
  <span className="shrink-0 rounded-4 bg-black px-1.5 py-0.5 text-caption-semibold-11 font-bold tabular-nums text-brand-500">
    {children}
  </span>
);

const SLIDE_CLASS_NAME = "w-[90%] shrink-0 snap-start";

interface MyRacesCardProps {
  memberName: string;
  myRaces: ReturnType<typeof useMyRaces>;
}

export const MyRacesCard = ({ memberName, myRaces }: MyRacesCardProps) => {
  const t = useTranslations("MyRaces");
  const { formatDday } = useRaceFormatter();
  const {
    challengeRaces,
    bookmarkedChallenges,
    isLoading,
    certifyButtonState,
    todayCertificationId,
  } = myRaces;
  const slideCount =
    Number(challengeRaces.length > 0) + Number(bookmarkedChallenges.length > 0);
  const { containerRef, index, handleScroll } =
    useSnapCarouselIndex(slideCount);

  if (isLoading) {
    return (
      <div className="px-5">
        <Skeleton className="h-64 rounded-16 bg-gray-100" />
      </div>
    );
  }

  if (slideCount === 0) {
    return (
      <div className="px-5">
        <Card asChild tone="dark">
          <section>
            <h2 className="text-title-bold-16">
              {t("emptyTitle", { name: memberName })}
            </h2>
            <p className="mb-3.5 mt-1 text-body-regular-12 text-gray-400">
              {t("emptyDescription")}
            </p>
            <Button asChild variant="neon" size="md" fontSize="16_bold">
              <Link href="/races/search">{t("browse")}</Link>
            </Button>
          </section>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex snap-x snap-mandatory scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5"
      >
        {challengeRaces.length > 0 && (
          <Card
            asChild
            tone="dark"
            className={slideCount > 1 ? SLIDE_CLASS_NAME : "w-full"}
          >
            <section>
              <h2 className="text-title-bold-16">
                {t("challengeTitle", { name: memberName })}
              </h2>
              <ul className="mb-3 mt-2">
                {challengeRaces.map(race => (
                  <li key={race.raceId}>
                    <Link
                      href={`/races/${race.raceId}?tab=run`}
                      onClick={() => trackEventCardClick(race.raceId, "home")}
                      className="flex items-center gap-2 py-1.5"
                    >
                      <DdayBadge>{formatDday(race.startAt)}</DdayBadge>
                      <span className="line-clamp-2 min-w-0 flex-1 text-label-medium-14">
                        {race.name}
                      </span>
                      {race.missionTitle && (
                        <span className="max-w-[45%] shrink-0 truncate text-body-regular-12 text-gray-300">
                          {race.missionTitle}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              <CertifyButton
                state={certifyButtonState}
                todayCertificationId={todayCertificationId}
              />
            </section>
          </Card>
        )}

        {bookmarkedChallenges.length > 0 && (
          <Card
            asChild
            tone="dark"
            className={slideCount > 1 ? SLIDE_CLASS_NAME : "w-full"}
          >
            <section>
              <h2 className="text-title-bold-16">
                {t("bookmarkedChallengeTitle", { name: memberName })}
              </h2>
              <ul className="mb-3 mt-2">
                {bookmarkedChallenges.map(race => (
                  <li key={race.raceId}>
                    <Link
                      href={`/races/${race.raceId}?tab=run`}
                      onClick={() => trackEventCardClick(race.raceId, "home")}
                      className="flex items-center gap-2 py-1.5"
                    >
                      <DdayBadge>{formatDday(race.startAt)}</DdayBadge>
                      <span className="line-clamp-2 min-w-0 flex-1 text-label-medium-14">
                        {race.name}
                      </span>
                      <span className="shrink-0 text-body-regular-12 text-gray-300">
                        {t("week", { week: race.currentWeek.weekNumber })}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant="ghost"
                size="md"
                fontSize="16_bold"
                className={OUTLINE_BUTTON_CLASS_NAME}
              >
                <Link
                  href={`/races/${bookmarkedChallenges[0].raceId}?tab=run`}
                  onClick={() =>
                    trackEventCardClick(bookmarkedChallenges[0].raceId, "home")
                  }
                >
                  {t("browseChallenge")}
                </Link>
              </Button>
            </section>
          </Card>
        )}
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
    </div>
  );
};
