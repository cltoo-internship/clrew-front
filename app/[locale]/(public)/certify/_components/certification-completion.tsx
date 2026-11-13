import { useRef, useState } from "react";

import { Check, ChevronRight, Download, Share } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { CertifiedRacesSheet } from "@/app/[locale]/(public)/certify/_components/certified-races-sheet";
import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CERTIFICATION_CARD_FILE_NAME,
  CertificationCardShareSheet,
} from "@/components/challenge/card/certification-card-share-sheet";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import {
  CertificationCardData,
  CertificationResultView,
} from "@/core/challenge/types";
import { getWeekProgressKey } from "@/core/challenge/utils";
import { useElementImageShare } from "@/hooks/use-element-image-share";
import { truncateText } from "@/util/value-util";

const RACE_CHIP_NAME_MAX_LENGTH = 12;

interface CardActionButtonProps {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

const CardActionButton = ({
  label,
  disabled,
  onClick,
  children,
}: CardActionButtonProps) => (
  <Button
    variant="ghost"
    size={null}
    fontSize={null}
    disabled={disabled}
    onClick={onClick}
    className="flex-col gap-1 text-[10px] font-bold leading-normal text-gray-700 disabled:bg-transparent"
  >
    <span className="grid size-[42px] place-items-center rounded-full bg-[rgba(242,242,242,0.24)]">
      {children}
    </span>
    {label}
  </Button>
);

interface CertificationCompletionProps {
  result: CertificationResultView;
  certification: CertificationCardData;
  exitPath: string;
}

export const CertificationCompletion = ({
  result,
  certification,
  exitPath,
}: CertificationCompletionProps) => {
  const t = useTranslations("CertificationCompletion");
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isRacesSheetOpen, setIsRacesSheetOpen] = useState(false);
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const { pendingTarget, share } = useElementImageShare(cardRef, {
    fileName: CERTIFICATION_CARD_FILE_NAME,
    screen: "V6",
  });
  const { weekNumber, races } = result;
  const [firstRace] = races;
  const moreRaceCount = races.length - 1;

  // 뒤로가기로 인증 흐름에 돌아오지 않게 바꿔 간다
  const exit = () => router.replace(exitPath);

  return (
    <>
      <NavBar left="close" onBack={exit} />
      <main className="flex flex-1 flex-col items-center gap-4 px-5 pb-6 pt-4 text-center">
        <h2 className="text-display-bold-28">{t("title")}</h2>
        <p className="text-body-regular-14 text-gray-600">
          {t(getWeekProgressKey(firstRace), {
            weekNumber,
            count: firstRace.myCertificationCount,
            required: firstRace.requiredCount,
          })}
        </p>

        <div ref={cardRef} className="w-[46.15%]">
          <CertificationCard certification={certification} ratio="STORY" />
        </div>

        <div className="flex justify-center gap-4">
          <CardActionButton
            label={t("save")}
            disabled={pendingTarget !== null}
            onClick={() => share("SAVE")}
          >
            <Download size={24} />
          </CardActionButton>
          <CardActionButton
            label={t("share")}
            onClick={() => setIsShareSheetOpen(true)}
          >
            <Share size={24} />
          </CardActionButton>
        </div>

        <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#cfcfcf] bg-white py-1.5 pl-2.5 pr-1.5">
          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-brand-500 text-[#173404]">
            <Check size={10} strokeWidth={3} />
          </span>
          <Link
            replace
            href={`/races/${firstRace.raceId}?tab=run`}
            aria-label={firstRace.name}
            className="flex min-w-0 items-center text-label-medium-13 text-gray-950"
          >
            {truncateText(firstRace.name, RACE_CHIP_NAME_MAX_LENGTH)}
            <ChevronRight size={14} aria-hidden="true" className="shrink-0" />
          </Link>
          {moreRaceCount > 0 && (
            <Button
              variant="ghost"
              size={null}
              fontSize={null}
              onClick={() => setIsRacesSheetOpen(true)}
              className="relative shrink-0 px-[7px] py-0.5 text-[11px] font-bold text-brand-500 before:absolute before:-inset-2"
            >
              {t("moreRaces", { count: moreRaceCount })}
            </Button>
          )}
        </div>
      </main>

      <BottomActionBar className="border-t-0">
        <CertifyCtaButton onClick={exit}>{t("confirm")}</CertifyCtaButton>
      </BottomActionBar>

      <CertifiedRacesSheet
        open={isRacesSheetOpen}
        onOpenChange={setIsRacesSheetOpen}
        races={races}
      />
      <CertificationCardShareSheet
        open={isShareSheetOpen}
        onOpenChange={setIsShareSheetOpen}
        certification={certification}
      />
    </>
  );
};
