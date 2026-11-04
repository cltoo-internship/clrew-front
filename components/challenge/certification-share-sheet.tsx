"use client";

import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { ImageShareSheet } from "@/components/ui/image-share-sheet";
import { CertificationCardRatioTypes } from "@/core/challenge/legacy-enums";
import { CertificationCardData } from "@/core/challenge/legacy-types";

interface CertificationShareSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  certification: CertificationCardData;
}

// V7 인증카드 공유 시트. 만든 카드를 스토리 비율(9:16) 한 장으로 공유한다
export const CertificationShareSheet = ({
  open,
  onOpenChange,
  certification,
}: CertificationShareSheetProps) => {
  const t = useTranslations("CertificationShareSheet");

  return (
    <ImageShareSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      description={t("description")}
      fileName="clrunners-card.png"
      previewClassName="drop-shadow-[0px_8px_9px_rgba(0,0,0,0.18)]"
    >
      <CertificationCard
        certification={{
          ...certification,
          card: {
            ...certification.card,
            ratio: CertificationCardRatioTypes.STORY.value,
          },
        }}
      />
    </ImageShareSheet>
  );
};
