"use client";

import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { ImageShareSheet } from "@/components/ui/image-share-sheet";
import { CertificationCardData } from "@/core/challenge/types";

export const CERTIFICATION_CARD_FILE_NAME = "clrunners-card.png";

interface CertificationCardShareSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  certification: CertificationCardData;
}

// V7 인증카드 공유 시트. 만든 카드를 스토리 비율(9:16) 한 장으로 공유한다
export const CertificationCardShareSheet = ({
  open,
  onOpenChange,
  certification,
}: CertificationCardShareSheetProps) => {
  const t = useTranslations("CertificationShareSheet");

  return (
    <ImageShareSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      description={t("description")}
      fileName={CERTIFICATION_CARD_FILE_NAME}
      screen="V7"
      previewClassName="w-[180px] drop-shadow-[0px_8px_9px_rgba(0,0,0,0.18)]"
    >
      <CertificationCard certification={certification} ratio="STORY" />
    </ImageShareSheet>
  );
};
