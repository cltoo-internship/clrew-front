import Link from "next/link";
import { useTranslations } from "next-intl";

import { WeekCertificationThumb } from "@/app/[locale]/(public)/my/_components/week-certification-thumb";
import { WeekProgressTag } from "@/app/[locale]/(public)/my/_components/week-progress-tag";
import { Button } from "@/components/ui/button";
import { MyCertifiedRace } from "@/core/challenge/types";

interface MyCertificationRecordProps {
  races: MyCertifiedRace[];
  totalCertificationCount: number;
  hasParticipatingRace: boolean;
}

// M1 챌린지 인증 기록. 서버가 최근 인증 대회 순으로 주고, 대회마다 가장 최근 인증 주차의 카드만 보여준다
export const MyCertificationRecord = ({
  races,
  totalCertificationCount,
  hasParticipatingRace,
}: MyCertificationRecordProps) => {
  const t = useTranslations("My");

  if (races.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 pb-7 pt-[86px] text-center">
        <span className="relative size-[102px]">
          <img
            src="/images/my/cloony-running.svg"
            alt=""
            width={80}
            height={67}
            className="absolute left-[10px] top-[25px]"
          />
        </span>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-[15px] font-bold leading-[1.45] text-gray-950">
            {t("emptyChallengeTitle")}
          </h2>
          <p className="whitespace-pre-line text-[13px] leading-[1.45] text-gray-500">
            {t("emptyChallengeDescription")}
          </p>
        </div>
        <Button
          asChild
          variant="ink"
          size={null}
          fontSize={null}
          className="mt-1 rounded-full px-5 py-2.5 text-[13px] font-bold leading-[1.45] text-brand-500"
        >
          {hasParticipatingRace ? (
            <Link href="/certify">{t("certifyFirstRun")}</Link>
          ) : (
            <Link href="/">{t("findRace")}</Link>
          )}
        </Button>
      </section>
    );
  }

  return (
    <section className="pt-4">
      <div className="flex items-center justify-between">
        <h2 className="text-title-bold-18 text-black">
          {t("challengeTitle")}
          <span className="ml-2 text-[15px] tabular-nums text-brand-500">
            {totalCertificationCount}
          </span>
        </h2>
        <span className="text-body-regular-12 text-gray-500">
          {t("latestCertificationFirst")}
        </span>
      </div>
      <ul className="mt-4 grid gap-4">
        {races.map(race => (
          <li key={race.raceId}>
            <div className="flex items-center gap-2">
              <Link
                href={`/my/challenges/${race.raceId}`}
                className="min-w-0 flex-1 truncate text-[14px] font-bold text-black"
              >
                {race.name}
              </Link>
              <WeekProgressTag week={race.latestWeek} />
            </div>
            <ul className="mt-2.5 grid grid-cols-3 gap-1">
              {race.latestWeek.certifications.map(certification => (
                <li key={certification.id}>
                  <WeekCertificationThumb certification={certification} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
};
