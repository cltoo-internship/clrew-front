import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HomeCertifyButtonState } from "@/core/challenge/types";
import { isRaceEnded } from "@/core/race/utils";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";
import { useRaceFormatter } from "@/hooks/use-race-formatter";

const CERTIFY_BUTTON_CLASS_NAME =
  "rounded-12 disabled:bg-gray-100 disabled:text-white";

const CertifyButton = ({ state }: { state: HomeCertifyButtonState }) => {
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
        <Link href="/certify">{t(`certifyButton.${state}`)}</Link>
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

export const MyRacesCard = ({ memberName }: { memberName: string }) => {
  const t = useTranslations("MyRaces");
  const { formatDday } = useRaceFormatter();
  const { challengeRaces, bookmarkedRaces, isLoading, certifyButtonState } =
    useMyRaces();

  if (isLoading) {
    return <Skeleton className="h-64 rounded-16 bg-gray-100" />;
  }

  if (challengeRaces.length === 0 && bookmarkedRaces.length === 0) {
    return (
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
    );
  }

  return (
    <Card asChild tone="dark">
      <section>
        {challengeRaces.length > 0 && (
          <>
            <h2 className="text-title-bold-16">
              {t("challengeTitle", { name: memberName })}
            </h2>
            <ul className="mb-3 mt-2">
              {challengeRaces.map(race => (
                <li key={race.raceId}>
                  <Link
                    href={`/races/${race.raceId}?tab=run`}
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
            <CertifyButton state={certifyButtonState} />
          </>
        )}

        {bookmarkedRaces.length > 0 && (
          <>
            {challengeRaces.length > 0 && (
              <div className="my-4 h-px bg-[rgba(255,255,255,0.12)]" />
            )}
            <h2 className="text-title-bold-16">{t("bookmarkedTitle")}</h2>
            <ul className="mt-2">
              {bookmarkedRaces.map(race => (
                <li key={race.raceId} className="flex items-center gap-2 py-2">
                  {isRaceEnded(race.startAt) ? (
                    <span className="shrink-0 rounded-4 bg-gray-600 px-1.5 py-0.5 text-caption-semibold-11 text-gray-200">
                      {t("ended")}
                    </span>
                  ) : (
                    <DdayBadge>{formatDday(race.startAt)}</DdayBadge>
                  )}
                  <span className="flex-1 text-label-medium-14">
                    {race.name}
                  </span>
                  <Link
                    href={`/races/${race.raceId}`}
                    className="flex h-8 shrink-0 items-center gap-0.5 rounded-8 border border-gray-600 px-2.5 text-label-semibold-12"
                  >
                    {t("community")} <ChevronRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </Card>
  );
};
