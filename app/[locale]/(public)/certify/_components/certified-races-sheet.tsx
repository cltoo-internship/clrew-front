import { Check, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { CertificationResultView } from "@/core/challenge/types";
import { useRaceFormatter } from "@/hooks/use-race-formatter";

interface CertifiedRacesSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  races: CertificationResultView["races"];
}

// V6-1 함께 인증한 챌린지
export const CertifiedRacesSheet = ({
  open,
  onOpenChange,
  races,
}: CertifiedRacesSheetProps) => {
  const t = useTranslations("CertificationCompletion");
  const { formatDday } = useRaceFormatter();

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent aria-describedby={undefined}>
        <BottomSheetTitle className="mt-3.5 text-[17px] font-bold">
          {t("racesSheetTitle")}{" "}
          <span className="text-[#4ca80f]">{races.length}</span>
        </BottomSheetTitle>
        <ul className="mt-5">
          {races.map(race => (
            <li
              key={race.raceId}
              className="border-b border-[#eee] last:border-b-0"
            >
              <Link
                replace
                href={`/races/${race.raceId}?tab=run`}
                className="flex h-[58px] items-center gap-3"
              >
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-500 text-[#173404]">
                  <Check size={12} strokeWidth={3} />
                </span>
                <span className="min-w-0 flex-1 truncate text-body-medium-15 text-gray-950">
                  {race.name}
                </span>
                <span className="shrink-0 text-body-regular-12 text-gray-500">
                  {formatDday(race.startAt)}
                </span>
                <ChevronRight size={18} className="shrink-0 text-[#9c9c9c]" />
              </Link>
            </li>
          ))}
        </ul>
      </BottomSheetContent>
    </BottomSheet>
  );
};
