import { BasicTemplate } from "@/components/challenge/card/templates/basic-template";
import { BibTemplate } from "@/components/challenge/card/templates/bib-template";
import { CharacterTemplate } from "@/components/challenge/card/templates/character-template";
import { LightningTemplate } from "@/components/challenge/card/templates/lightning-template";
import { PhotoTemplate } from "@/components/challenge/card/templates/photo-template";
import {
  CertificationCardRatio,
  CertificationCardRatioTypes,
} from "@/core/challenge/enums";
import {
  CardTemplateProps,
  CertificationCardData,
} from "@/core/challenge/types";
import { getCardColorIndex, getCardFigures } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

interface CertificationCardProps {
  certification: CertificationCardData;
  ratio: CertificationCardRatio;
  className?: string;
}

const CARD_RADIUS_CLASS_NAMES = {
  STORY: "rounded-[5.76cqw]",
  FEED: "rounded-[4.94cqw]",
};

const CardContent = ({
  certification,
  ...templateProps
}: CardTemplateProps & { certification: CertificationCardData }) => {
  const { template } = certification.card;

  switch (template) {
    case "PHOTO":
      return (
        <PhotoTemplate
          certification={certification}
          ratio={templateProps.ratio}
        />
      );
    case "BASIC":
      return <BasicTemplate {...templateProps} />;
    case "LIGHTNING":
      return <LightningTemplate {...templateProps} />;
    case "BIB":
      return <BibTemplate {...templateProps} />;
    case "CHARACTER_1":
    case "CHARACTER_2":
      return <CharacterTemplate template={template} {...templateProps} />;
    default:
      return null;
  }
};

// 카드가 그려지는 너비에 맞춰 글자와 여백이 함께 줄고 늘도록 시안 카드 너비(243px) 기준 cqw 로 그린다
export const CertificationCard = ({
  certification,
  ratio,
  className,
}: CertificationCardProps) => {
  const { template, colorIndex } = certification.card;

  return (
    <div
      className={cn(
        "relative [container-type:inline-size]",
        CertificationCardRatioTypes[ratio].aspectClassName,
        className,
      )}
    >
      <div
        className={cn(
          "absolute inset-0 overflow-hidden",
          CARD_RADIUS_CLASS_NAMES[ratio],
        )}
      >
        <CardContent
          certification={certification}
          figures={getCardFigures(certification)}
          ratio={ratio}
          colorIndex={getCardColorIndex(template, colorIndex)}
        />
      </div>
    </div>
  );
};
