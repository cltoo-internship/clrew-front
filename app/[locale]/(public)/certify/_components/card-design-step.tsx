import { Check, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Chip, chipVariants } from "@/components/ui/chip";
import { ImagePicker } from "@/components/ui/image-picker";
import {
  CertificationCardRatioTypes,
  CertificationTemplateTypes,
} from "@/core/challenge/legacy-enums";
import {
  CertificationCardData,
  CertificationCardDesign,
} from "@/core/challenge/legacy-types";
import { cn } from "@/util/other-utils";

const TEMPLATES = Object.values(CertificationTemplateTypes);
const RATIOS = Object.values(CertificationCardRatioTypes);
const TOGGLES = ["showRecord", "showRaceName"] as const;

interface CardDesignStepProps {
  cardData: CertificationCardData;
  hasImage: boolean;
  onImageChange: (image: File | null) => void;
  onCardChange: (card: CertificationCardDesign) => void;
  onBack: () => void;
  onDecorate: () => void;
  onSubmit: () => void;
}

export const CardDesignStep = ({
  cardData,
  hasImage,
  onImageChange,
  onCardChange,
  onBack,
  onDecorate,
  onSubmit,
}: CardDesignStepProps) => {
  const t = useTranslations("CardDesign");
  const tTemplate = useTranslations("Enums.CertificationTemplate");
  const tRatio = useTranslations("Enums.CertificationCardRatio");
  const { card } = cardData;
  const changeCard = (patch: Partial<CertificationCardDesign>) =>
    onCardChange({ ...card, ...patch });

  return (
    <div className="flex flex-1 flex-col bg-gray-950 text-white">
      <NavBar
        title={t("title")}
        onBack={onBack}
        className="bg-gray-950 text-white"
      />
      <main className="flex-1 pb-6">
        <div className="mx-auto w-1/2 pt-3">
          <CertificationCard certification={cardData} />
        </div>

        <div className="scrollbar-hide mt-5 flex gap-1.5 overflow-x-auto px-5">
          <ImagePicker
            onSelect={onImageChange}
            className={chipVariants({ variant: "dark", size: "sm" })}
          >
            {t(hasImage ? "changePhoto" : "addPhoto")}
          </ImagePicker>
          {hasImage && (
            <Chip variant="dark" size="sm" onClick={() => onImageChange(null)}>
              {t("withoutPhoto")}
            </Chip>
          )}
        </div>

        <div className="scrollbar-hide mt-2 flex gap-1.5 overflow-x-auto px-5">
          {RATIOS.map(ratio => (
            <Chip
              key={ratio.value}
              variant="dark"
              size="sm"
              selected={card.ratio === ratio.value}
              onClick={() => changeCard({ ratio: ratio.value })}
            >
              {tRatio(ratio.value)}
            </Chip>
          ))}
          {TOGGLES.map(field => (
            <Chip
              key={field}
              variant="dark"
              size="sm"
              selected={card[field]}
              onClick={() => changeCard({ [field]: !card[field] })}
            >
              {card[field] && <Check size={12} strokeWidth={3} />}
              {t(field)}
            </Chip>
          ))}
        </div>

        <div
          role="radiogroup"
          aria-label={t("templateLabel")}
          className="scrollbar-hide mt-4 flex gap-2.5 overflow-x-auto px-5"
        >
          {TEMPLATES.map(template => {
            const selected = card.template === template.value;
            return (
              <Button
                key={template.value}
                variant="ghost"
                size="tile"
                role="radio"
                aria-checked={selected}
                onClick={() => changeCard({ template: template.value })}
                className="w-16 shrink-0 gap-1.5"
              >
                <CertificationCard
                  certification={{
                    ...cardData,
                    card: {
                      ...card,
                      template: template.value,
                      ratio: "FEED",
                      decorations: [],
                    },
                  }}
                  className={cn(selected && "ring-2 ring-brand-500")}
                />
                <span
                  className={cn(
                    "text-caption-semibold-11",
                    selected ? "text-brand-500" : "text-gray-400",
                  )}
                >
                  {tTemplate(template.value)}
                </span>
              </Button>
            );
          })}
        </div>
      </main>

      <div className="sticky bottom-0 flex gap-2 bg-gray-950 px-5 pb-safe pt-3">
        <Button
          variant="ghost"
          size="tile"
          fontSize={null}
          onClick={onDecorate}
          className="size-14 shrink-0 gap-0.5 bg-gray-800 text-caption-semibold-11 text-white"
        >
          <Pencil size={16} /> {t("decorate")}
        </Button>
        <Button variant="neon" size="lg" onClick={onSubmit}>
          {t("submit")}
        </Button>
      </div>
    </div>
  );
};
