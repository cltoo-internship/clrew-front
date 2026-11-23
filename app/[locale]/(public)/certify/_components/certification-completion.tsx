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
import { useElementImageShare } from "@/hooks/use-element-image-share";
import { cn } from "@/util/other-utils";
import { truncateText } from "@/util/value-util";

const RACE_CHIP_NAME_MAX_LENGTH = 12;

// 완료 화면이 열릴 때 한 번만 도는 모션이다. 문구 → 카드 → 불꽃 · 빛 → 버튼 순으로 이어지고,
// 동작 줄이기를 켠 기기에서는 움직임 없이 카드만 서서히 나타난다
const RISE_IN_CLASS_NAME =
  "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 motion-safe:ease-out motion-safe:fill-mode-both";

// 카드 뒤에서 사방으로 튀는 불꽃 줄기 수. 브랜드 번개가 치는 순간처럼 연두와 검정을 번갈아 쓴다
const SPARK_COUNT = 14;
// 카드 너비를 100 으로 본 반너비 · 반높이 (9:16)
const CARD_HALF_WIDTH = 50;
const CARD_HALF_HEIGHT = (50 * 16) / 9;

// 불꽃이 카드 가장자리에서 시작하도록, 중심에서 각도 방향으로 가장자리까지의 거리를 구한다 (단위 cqw)
const SPARKS = Array.from({ length: SPARK_COUNT }, (_, index) => {
  const angle = (360 / SPARK_COUNT) * index + 360 / SPARK_COUNT / 2;
  const radian = (angle * Math.PI) / 180;
  const edgeDistance = Math.min(
    CARD_HALF_WIDTH / Math.abs(Math.sin(radian)),
    CARD_HALF_HEIGHT / Math.abs(Math.cos(radian)),
  );

  return {
    angle,
    from: edgeDistance - 8,
    // 줄기마다 뻗는 길이를 달리해 고르게 퍼진 원처럼 보이지 않게 한다
    to: edgeDistance + (index % 3 === 0 ? 34 : 22),
    isInk: index % 2 === 1,
  };
});

const CardIssueSparks = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute left-1/2 top-1/2 motion-reduce:hidden"
  >
    {SPARKS.map(({ angle, from, to, isInk }) => (
      <span
        key={angle}
        className="absolute left-0 top-0"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <span
          className={cn(
            "absolute -left-[1.2cqw] -top-[7cqw] h-[14cqw] w-[2.4cqw] rounded-full motion-safe:animate-spark-burst motion-safe:[animation-delay:380ms]",
            isInk ? "bg-gray-950" : "bg-brand-500",
          )}
          style={
            {
              "--spark-from": `${from}cqw`,
              "--spark-to": `${to}cqw`,
            } as React.CSSProperties
          }
        />
      </span>
    ))}
  </div>
);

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
  const { races } = result;
  const [firstRace] = races;
  const moreRaceCount = races.length - 1;

  // 뒤로가기로 인증 흐름에 돌아오지 않게 바꿔 간다
  const exit = () => router.replace(exitPath);

  return (
    <>
      <NavBar left="close" onBack={exit} />
      <main className="flex flex-1 flex-col items-center gap-4 px-5 pb-6 pt-4 text-center">
        <h2 className={cn("text-display-bold-28", RISE_IN_CLASS_NAME)}>
          {t("title")}
        </h2>
        <p
          className={cn(
            "text-body-regular-14 text-gray-600 motion-safe:[animation-delay:75ms]",
            RISE_IN_CLASS_NAME,
          )}
        >
          {t("description")}
        </p>

        {/* 불꽃 크기를 카드 너비 기준(cqw)으로 잡으려고 바깥 틀을 컨테이너로 둔다. 틀은 움직이지 않고 안쪽 카드만 움직인다 */}
        <div className="relative w-[46.15%] [container-type:inline-size]">
          <CardIssueSparks />
          <div className="relative motion-safe:animate-card-issue motion-safe:[animation-delay:120ms] motion-reduce:duration-300 motion-reduce:animate-in motion-reduce:fade-in-0">
            {/* 저장 · 공유 이미지는 cardRef 안만 찍는다. 빛 띠는 이미지에 들어가지 않게 밖에 둔다 */}
            <div ref={cardRef}>
              <CertificationCard certification={certification} ratio="STORY" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[5.76cqw] motion-reduce:hidden"
            >
              <span className="absolute inset-y-0 left-0 w-[38%] bg-gradient-to-r from-transparent via-white/70 to-transparent motion-safe:animate-card-shine motion-safe:[animation-delay:520ms]" />
            </div>
          </div>
        </div>

        <div
          className={cn(
            "flex justify-center gap-4 motion-safe:[animation-delay:500ms]",
            RISE_IN_CLASS_NAME,
          )}
        >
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

        <div
          className={cn(
            "inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#cfcfcf] bg-white py-1.5 pl-2.5 pr-1.5 motion-safe:[animation-delay:560ms]",
            RISE_IN_CLASS_NAME,
          )}
        >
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
