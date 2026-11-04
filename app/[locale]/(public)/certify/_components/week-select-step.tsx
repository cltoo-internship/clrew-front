import { Check } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CertifiableRace, CertifiableWeek } from "@/core/challenge/types";
import { getSelectableRaceIds } from "@/core/challenge/utils";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { cn } from "@/util/other-utils";

interface RaceRowProps {
  race: CertifiableRace;
  checked: boolean;
  onClick: () => void;
}

const RaceRow = ({ race, checked, onClick }: RaceRowProps) => {
  const t = useTranslations("Certify");
  const { formatDday } = useRaceFormatter();
  const { certifiedTodayByMe, weekAchievedByMe } = race;
  const blockedLabel = weekAchievedByMe
    ? t("weekAchieved")
    : certifiedTodayByMe
    ? t("certifiedToday")
    : null;

  return (
    <Button
      variant="ghost"
      size="row"
      role="checkbox"
      aria-checked={checked}
      disabled={!!blockedLabel}
      onClick={onClick}
      className="h-auto gap-3 py-3 disabled:bg-transparent"
    >
      <span
        className={cn(
          "grid size-[22px] shrink-0 place-items-center rounded-full",
          checked
            ? "bg-gray-950 text-brand-500"
            : "border-[1.5px] border-gray-200 bg-white",
        )}
      >
        {checked && <Check size={14} strokeWidth={3} />}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-title-semibold-14",
          blockedLabel ? "text-gray-400" : "text-gray-950",
        )}
      >
        {race.name}
      </span>
      <span className="shrink-0 text-body-regular-12 text-gray-500">
        {blockedLabel ??
          t("raceProgress", {
            count: race.myCertificationCount,
            required: race.requiredCount,
            dday: formatDday(race.startAt),
          })}
      </span>
    </Button>
  );
};

interface WeekGroupProps {
  week: CertifiableWeek;
  raceIds: number[];
  onRaceIdsChange: (raceIds: number[]) => void;
}

const WeekGroup = ({ week, raceIds, onRaceIdsChange }: WeekGroupProps) => {
  const t = useTranslations("Certify");
  const selectableRaceIds = getSelectableRaceIds(week);
  const isSelected = week.races.some(r => raceIds.includes(r.raceId));
  const isDimmed =
    selectableRaceIds.length === 0 || (raceIds.length > 0 && !isSelected);

  const selectWeek = () => onRaceIdsChange(selectableRaceIds);

  // 최소 1개는 선택된 상태로 둔다
  const toggleRace = (raceId: number) => {
    if (!raceIds.includes(raceId)) {
      onRaceIdsChange([...raceIds, raceId]);
    } else if (raceIds.length > 1) {
      onRaceIdsChange(raceIds.filter(id => id !== raceId));
    }
  };

  return (
    <section
      className={cn("rounded-12 bg-white px-3.5 py-1.5", {
        "opacity-45": isDimmed,
      })}
    >
      <Button
        variant="ghost"
        size="row"
        disabled={selectableRaceIds.length === 0}
        onClick={selectWeek}
        className="h-auto gap-2.5 py-2.5 disabled:bg-transparent"
      >
        <span className="min-w-0 flex-1 truncate text-body-regular-12 text-gray-500">
          {t("weekGroup", {
            weekNumber: week.weekNumber,
            missionTitle: week.missionTitle,
          })}
        </span>
        <span
          className={cn(
            "shrink-0 text-caption-semibold-12",
            isSelected ? "text-brand-500" : "text-gray-500",
          )}
        >
          {week.races.length}
        </span>
      </Button>
      <div className="h-px bg-[#e0e0e0]" />
      {week.races.map(race => (
        <RaceRow
          key={race.raceId}
          race={race}
          checked={raceIds.includes(race.raceId)}
          onClick={() => (isSelected ? toggleRace(race.raceId) : selectWeek())}
        />
      ))}
      {isSelected && <div className="h-px bg-[#e0e0e0]" />}
    </section>
  );
};

interface WeekSelectStepProps {
  weeks: CertifiableWeek[];
  raceIds: number[];
  onRaceIdsChange: (raceIds: number[]) => void;
  onNext: () => void;
}

export const WeekSelectStep = ({
  weeks,
  raceIds,
  onRaceIdsChange,
  onNext,
}: WeekSelectStepProps) => {
  const t = useTranslations("Certify");

  return (
    <>
      <CertifyProgress title={t("title")} current={1} />
      <main className="flex-1 px-5 pb-6 pt-5">
        <h2 className="text-title-bold-22">{t("weekStepTitle")}</h2>
        <p className="mt-1.5 text-body-regular-13 text-gray-500">
          {t("weekStepDescription")}
        </p>
        {weeks.length === 0 ? (
          <>
            <EmptyState
              title={t("emptyTitle")}
              description={t("emptyDescription")}
            />
            <Button asChild variant="line" size="md" fontSize="14_bold">
              <Link href="/races/search">{t("browseRaces")}</Link>
            </Button>
          </>
        ) : (
          <div className="mt-5 grid gap-3">
            {weeks.map(week => (
              <WeekGroup
                key={week.weekNumber}
                week={week}
                raceIds={raceIds}
                onRaceIdsChange={onRaceIdsChange}
              />
            ))}
          </div>
        )}
      </main>
      {weeks.length > 0 && (
        <BottomActionBar className="flex-col border-t-0">
          <p className="whitespace-pre-line text-center text-body-regular-13 text-gray-500">
            {t("weekStepNotice")}
          </p>
          <CertifyCtaButton disabled={raceIds.length === 0} onClick={onNext}>
            {t("nextStep")}
          </CertifyCtaButton>
        </BottomActionBar>
      )}
    </>
  );
};
