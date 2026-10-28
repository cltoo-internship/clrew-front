import { Camera, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyRaces } from "@/hooks/agent-query/use-my-races";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface MyRaceRowProps {
  href: string;
  startAt: string;
  shortName: string;
  meta: string;
  action: string;
}

const MyRaceRow = ({
  href,
  startAt,
  shortName,
  meta,
  action,
}: MyRaceRowProps) => {
  const { formatDday } = useRaceFormatter();
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 py-3 [&+&]:border-t [&+&]:border-[rgba(255,255,255,0.1)]"
    >
      <span className="w-10 shrink-0 text-label-semibold-12 tabular-nums text-brand-500">
        {formatDday(startAt)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-label-medium-14">{shortName}</span>
        <span className="text-body-regular-12 tabular-nums text-gray-400">
          {meta}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-0.5 text-label-semibold-12 text-gray-300">
        {action} <ChevronRight size={14} />
      </span>
    </Link>
  );
};

const CertifyButton = () => {
  const t = useTranslations("MyChallenge");
  return (
    <Button asChild variant="neon" size="md" fontSize="16_bold">
      <Link href="/certify">
        <Camera size={18} strokeWidth={2.2} /> {t("certify")}
      </Link>
    </Button>
  );
};

export const MyChallengeCard = ({ memberName }: { memberName: string }) => {
  const t = useTranslations("MyChallenge");
  const { formatMission } = useRaceFormatter();
  const { challengeRaces, interestRaces, isLoading } = useMyRaces();

  if (isLoading) {
    return <Skeleton className="h-[260px] rounded-16 bg-gray-100" />;
  }

  if (challengeRaces.length === 0 && interestRaces.length === 0) {
    return (
      <section className="rounded-16 bg-gray-950 px-4 pb-4 pt-[18px] text-white">
        <h2 className="text-title-bold-16">
          {t("emptyTitle", { name: memberName })}
        </h2>
        <p className="mb-3.5 mt-1 text-body-regular-12 text-gray-400">
          {t("emptyDescription")}
        </p>
        <CertifyButton />
      </section>
    );
  }

  return (
    <section className="rounded-16 bg-gray-950 px-4 pb-3.5 pt-4 text-white">
      <div className="flex items-center justify-between">
        <h2 className="text-title-bold-16">{t("challengeTitle")}</h2>
        <span className="text-body-regular-12 tabular-nums text-gray-400">
          {t("count", { count: challengeRaces.length })}
        </span>
      </div>
      <div className="mt-1">
        {challengeRaces.map(race => (
          <MyRaceRow
            key={race.raceId}
            href={`/races/${race.raceId}?tab=run`}
            startAt={race.startAt}
            shortName={race.shortName}
            meta={t("challengeMeta", {
              mission: formatMission(race.missionDistanceKm),
              count: race.certificationCount,
            })}
            action={t("view")}
          />
        ))}
      </div>
      <div className="mt-1.5">
        <CertifyButton />
      </div>

      {interestRaces.length > 0 && (
        <>
          <div className="mb-3.5 mt-4 h-px bg-[rgba(255,255,255,0.1)]" />
          <div className="flex items-center justify-between">
            <h2 className="text-title-bold-16">{t("interestTitle")}</h2>
            <span className="text-body-regular-12 tabular-nums text-gray-400">
              {t("count", { count: interestRaces.length })}
            </span>
          </div>
          <div className="mt-1">
            {interestRaces.map(race => (
              <MyRaceRow
                key={race.raceId}
                href={`/races/${race.raceId}`}
                startAt={race.startAt}
                shortName={race.shortName}
                meta={t("interestMeta", {
                  date: formatMonthDayWithWeekday(race.startAt),
                  count: race.interestCount,
                })}
                action={t("community")}
              />
            ))}
          </div>
          <p className="mt-2.5 text-body-regular-12 text-gray-500">
            {t("interestNote")}
          </p>
        </>
      )}
    </section>
  );
};
