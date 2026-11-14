import { Fragment } from "react";

import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  HomeCertifyButtonState,
  MyChallengeRace,
} from "@/core/challenge/types";
import { trackEvent } from "@/util/analytics-util";
import { trackEventCardClick } from "@/util/event-card-analytics-util";

// 시안(H2) 기준 최대 2개까지 보이고, 3개 이상일 때만 [더보기] 로 함께 달려요 탭을 연다
const MAX_VISIBLE_CHALLENGES = 2;

const CERTIFY_BUTTON_CLASS_NAME =
  "mt-auto h-[21.33cqw] w-full rounded-[5.33cqw] px-0 text-[8cqw] font-bold";

interface CertifyButtonProps {
  state: HomeCertifyButtonState;
  todayCertificationId?: number;
}

const CertifyButton = ({ state, todayCertificationId }: CertifyButtonProps) => {
  const t = useTranslations("MyChallengeCard");

  if (state === "CERTIFIABLE") {
    return (
      <Button
        asChild
        variant="neon"
        size={null}
        fontSize={null}
        className={CERTIFY_BUTTON_CLASS_NAME}
      >
        <Link
          href="/certify"
          onClick={() => trackEvent("certify_entry", { source: "H2" })}
        >
          {t("certify")}
        </Link>
      </Button>
    );
  }

  if (state === "CERTIFIED_TODAY" && todayCertificationId) {
    return (
      <Button
        asChild
        variant="ghost"
        size={null}
        fontSize={null}
        className={`${CERTIFY_BUTTON_CLASS_NAME} border border-brand-500 text-brand-500`}
      >
        <Link href={`/my/certifications/${todayCertificationId}`}>
          {t("certifiedToday")}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant="neon"
      size={null}
      fontSize={null}
      disabled
      className={`${CERTIFY_BUTTON_CLASS_NAME} disabled:bg-gray-800 disabled:text-gray-500`}
    >
      {t("certify")}
    </Button>
  );
};

const ChallengeSummary = ({ race }: { race: MyChallengeRace }) => {
  const t = useTranslations("MyChallengeCard");
  return (
    <Link
      href={`/my/challenges/${race.raceId}`}
      onClick={() => trackEventCardClick(race.raceId, "home")}
      className="flex flex-col gap-[2cqw]"
    >
      <span className="flex min-w-0 items-center gap-[2.67cqw]">
        {race.currentWeekNumber && (
          <span className="shrink-0 rounded-[1.33cqw] bg-white/[0.14] px-[2cqw] py-[0.67cqw] text-[4.67cqw] font-bold text-brand-500">
            {t("week", { week: race.currentWeekNumber })}
          </span>
        )}
        <span className="truncate text-[6.67cqw] font-bold text-white">
          {race.name}
        </span>
        <span
          aria-hidden="true"
          className="shrink-0 text-[5.56cqw] font-bold text-gray-500"
        >
          ›
        </span>
      </span>
      {race.requiredCount && (
        <span className="flex items-baseline gap-[1.33cqw]">
          <span className="text-[11.33cqw] font-black tabular-nums leading-[1.1] text-brand-500">
            {race.myCertificationCountInWeek}/{race.requiredCount}
          </span>
          <span className="text-[4.67cqw] font-bold text-white">
            {t(race.weekAchievedByMe ? "achieved" : "certifiedCount")}
          </span>
        </span>
      )}
    </Link>
  );
};

interface MyChallengeCardProps {
  races: MyChallengeRace[];
  certifyButtonState: HomeCertifyButtonState;
  todayCertificationId?: number;
}

// 홈(H2) 인증카드 캐러셀의 첫 카드. 인증카드와 같은 4:5 크기라 시안 카드 너비(233.65px) 기준 cqw 로 그린다
export const MyChallengeCard = ({
  races,
  certifyButtonState,
  todayCertificationId,
}: MyChallengeCardProps) => {
  const t = useTranslations("MyChallengeCard");
  return (
    <div className="[container-type:inline-size]">
      <section className="relative flex aspect-[4/5] flex-col overflow-hidden rounded-[6.67cqw] bg-black p-[8cqw]">
        <img
          src="/images/home/my-challenge-character.svg"
          alt=""
          width={34}
          height={33}
          className="absolute right-[6.11%] top-[4.79%] w-[14.56%]"
        />
        <h3 className="font-card-mono text-[4cqw] font-bold text-brand-500">
          MY CHALLENGE
        </h3>
        <div className="mt-[11.33cqw]">
          {races.slice(0, MAX_VISIBLE_CHALLENGES).map((race, index) => (
            <Fragment key={race.raceId}>
              {index > 0 && <hr className="my-[6.67cqw] border-white/15" />}
              <ChallengeSummary race={race} />
            </Fragment>
          ))}
        </div>
        {races.length > MAX_VISIBLE_CHALLENGES && (
          <Link
            href="/community?tab=run"
            className="ml-auto mt-[2cqw] text-[5.56cqw] font-bold text-gray-500"
          >
            {t("more")}
          </Link>
        )}
        <CertifyButton
          state={certifyButtonState}
          todayCertificationId={todayCertificationId}
        />
      </section>
      <p className="mt-2 text-[12px] font-bold">{t("caption")}</p>
    </div>
  );
};
