"use client";

import { useRef, useState } from "react";

import { Download, Share } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CERTIFICATION_CARD_FILE_NAME,
  CertificationCardShareSheet,
} from "@/components/challenge/card/certification-card-share-sheet";
import { BackButton, NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { CheerEmojiTypes } from "@/core/challenge/enums";
import { useMyCertification } from "@/hooks/agent-query/use-my-certification";
import { useElementImageShare } from "@/hooks/use-element-image-share";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { formatMonthDayWithWeekday } from "@/util/date-util";

const ACTION_BUTTON_CLASS_NAME =
  "size-[42px] rounded-full bg-[rgba(242,242,242,0.2)] text-white";

const MyCertificationPage = ({
  params,
}: {
  params: { certificationId: string };
}) => {
  const t = useTranslations("MyCertification");
  const { isReady } = useRequireLoginPage();
  const { certification, isLoading } = useMyCertification(
    Number(params.certificationId),
    isReady,
  );
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { pendingTarget, share } = useElementImageShare(cardRef, {
    fileName: CERTIFICATION_CARD_FILE_NAME,
    screen: "M1-2-2",
  });

  if (!certification) {
    return (
      <>
        <NavBar title={t("title")} />
        {!isReady || isLoading ? (
          <Loading className="flex-1" />
        ) : (
          <EmptyState title={t("notFoundTitle")} />
        )}
      </>
    );
  }

  const { reactions } = certification;

  return (
    <div className="flex flex-1 flex-col bg-[#111] text-white">
      <header className="flex h-12 shrink-0 items-center justify-between pl-[23px] pr-1">
        <h1 className="truncate text-label-medium-14 text-[#dcdcdc]">
          {t("detailTitle", {
            date: formatMonthDayWithWeekday(certification.runDate),
            week: certification.weekNumber,
          })}
        </h1>
        <BackButton icon="close" />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-[15px] pb-12">
        <div ref={cardRef} className="w-[73.6%]">
          <CertificationCard certification={certification} ratio="STORY" />
        </div>

        {reactions.length > 0 && (
          <ul className="flex items-center gap-[2.5px] rounded-full border-[1.26px] border-[rgba(255,255,255,0.18)] bg-[rgba(0,0,0,0.45)] px-[7.5px] py-1.5">
            {reactions.map(({ emoji, count }) => (
              <li
                key={emoji}
                className="flex items-center gap-1 py-1 pl-[9px] pr-2.5"
              >
                <span className="text-[17.6px] leading-[1.5]">
                  {CheerEmojiTypes[emoji].optionLabel}
                </span>
                <span className="text-[13.9px] font-bold tabular-nums">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("save")}
            disabled={pendingTarget !== null}
            onClick={() => share("SAVE")}
            className={ACTION_BUTTON_CLASS_NAME}
          >
            <Download size={22} strokeWidth={2} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("share")}
            onClick={() => setIsShareSheetOpen(true)}
            className={ACTION_BUTTON_CLASS_NAME}
          >
            <Share size={22} strokeWidth={2} />
          </Button>
        </div>
      </main>

      <CertificationCardShareSheet
        open={isShareSheetOpen}
        onOpenChange={setIsShareSheetOpen}
        certification={certification}
      />
    </div>
  );
};

export default MyCertificationPage;
