import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { TemplateColorCarousel } from "@/app/[locale]/(public)/certify/_components/template-color-carousel";
import { CertificationCard } from "@/components/challenge/card/certification-card";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { Button } from "@/components/ui/button";
import { ImagePicker } from "@/components/ui/image-picker";
import {
  CertificationTemplate,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { CertificationFormValues } from "@/core/challenge/types";
import {
  toCardPreviewData,
  toCertificationPayload,
  validateCardImage,
} from "@/core/challenge/utils";
import { trackEvent } from "@/util/analytics-util";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

import type { FormikProps } from "formik";

const TEMPLATES = Object.values(CertificationTemplateTypes).filter(
  ({ value }) => value !== "PHOTO",
);

const TILE_CLASS_NAME = "relative h-[110px] w-[62px] overflow-hidden";

interface TileLabelProps {
  selected: boolean;
  children: React.ReactNode;
}

const TileLabel = ({ selected, children }: TileLabelProps) => (
  <span
    className={cn(
      "mt-1.5 block whitespace-nowrap text-center",
      selected
        ? "text-caption-semibold-11 text-gray-950"
        : "text-caption-regular-11 text-gray-500",
    )}
  >
    {children}
  </span>
);

interface CardDesignStepProps {
  formik: FormikProps<CertificationFormValues>;
  imageUrl: string | null;
  hasFailed: boolean;
  onDecorate: () => void;
  onSubmit: () => void;
}

export const CardDesignStep = ({
  formik,
  imageUrl,
  hasFailed,
  onDecorate,
  onSubmit,
}: CardDesignStepProps) => {
  const t = useTranslations("CardDesign");
  const tTemplate = useTranslations("Enums.CertificationTemplate");
  const { values } = formik;
  const { draft } = values;
  const isPhoto = draft.template === "PHOTO";
  const isTemplate = !!draft.template && !isPhoto;

  const previewData = toCardPreviewData(values, imageUrl);

  const selectTemplate = (template: CertificationTemplate) => {
    // 같은 타일이면 캐러셀 위치가 그대로라, 색을 0번으로 되돌리면 미리보기와 저장값이 어긋난다
    if (draft.template === template) return;
    trackEvent("card_background_select", {
      type: "template",
      template,
      color: 0,
    });
    changeFormikField(formik, "draft", { ...draft, template, colorIndex: 0 });
  };

  const selectImage = (file: File) => {
    const validation = validateCardImage(file);
    if (validation !== "OK") {
      trackEvent("certify_fail", {
        fail_reason: `image_${validation.toLowerCase()}`,
      });
      toast(t(validation === "TOO_LARGE" ? "imageTooLarge" : "imageNotImage"));
      return;
    }
    trackEvent("card_background_select", { type: "photo" });
    changeFormikField(formik, "image", file);
    changeFormikField(formik, "draft", { ...draft, template: "PHOTO" });
  };

  return (
    <>
      <CertifyProgress title={t("title")} current={3} />
      <main className="flex-1 pb-6 pt-[29px]">
        {isTemplate ? (
          <TemplateColorCarousel
            key={draft.template}
            template={draft.template}
            data={previewData}
            onColorChange={colorIndex => {
              if (colorIndex !== draft.colorIndex) {
                trackEvent("card_background_select", {
                  type: "template",
                  template: draft.template ?? undefined,
                  color: colorIndex,
                });
              }
              changeFormikField(formik, "draft", { ...draft, colorIndex });
            }}
          />
        ) : isPhoto ? (
          <CertificationCard
            ratio="STORY"
            certification={{
              ...previewData,
              card: toCertificationPayload(draft, values.image).card,
            }}
            className="mx-auto w-[50.77%]"
          />
        ) : (
          <ImagePicker
            onSelect={selectImage}
            aria-label={t("photoTile")}
            className="mx-auto flex aspect-[9/16] w-[50.77%] flex-col items-center justify-center rounded-[10px] border-[1.5px] border-dashed border-gray-200 bg-[#f5f5f5] text-center"
          >
            <Plus size={24} className="text-gray-700" />
            <span className="mt-4 text-label-semibold-13 text-gray-950">
              {t("photoPlaceholderTitle")}
            </span>
            <span className="mt-1 text-caption-regular-10 text-gray-400">
              {t("photoPlaceholderDescription")}
            </span>
          </ImagePicker>
        )}
        {!isTemplate && <div className="mt-[11px] h-1.5" />}
        <p className="mb-[13px] mt-1.5 h-[17px] text-center text-body-regular-12 text-gray-500">
          {isTemplate && t("swipeHint")}
        </p>

        <section>
          <div className="flex items-baseline gap-[13px] px-5">
            <h2 className="text-title-semibold-14">{t("background")}</h2>
            <p className="text-body-regular-12 text-gray-400">
              {t(isTemplate ? "templateHint" : "photoHint")}
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label={t("background")}
            className="scrollbar-hide mt-2 flex items-start gap-2.5 overflow-x-auto px-5 pb-1"
          >
            <ImagePicker
              onSelect={selectImage}
              aria-label={t(isPhoto ? "changePhotoTile" : "photoTile")}
              className="shrink-0"
            >
              <span
                className={cn(
                  TILE_CLASS_NAME,
                  "grid place-items-center rounded-[10px] bg-[#f5f5f5]",
                  isPhoto && "border-[3px] border-gray-950",
                  !isPhoto && "border-2 border-dashed",
                  !isPhoto &&
                    (isTemplate ? "border-gray-200" : "border-gray-950"),
                )}
              >
                {isPhoto && imageUrl ? (
                  <img
                    src={imageUrl}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  <Plus
                    size={22}
                    className={isTemplate ? "text-gray-400" : "text-gray-950"}
                  />
                )}
              </span>
              <TileLabel selected={!isTemplate}>
                {t(isPhoto ? "changePhotoTile" : "photoTile")}
              </TileLabel>
            </ImagePicker>

            {TEMPLATES.map(({ value: template }) => {
              const selected = draft.template === template;

              return (
                <Button
                  key={template}
                  variant="ghost"
                  size="tile"
                  fontSize={null}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => selectTemplate(template)}
                  className="w-[62px] shrink-0 gap-0"
                >
                  <span className={cn(TILE_CLASS_NAME, "rounded-8")}>
                    <CertificationCard
                      ratio="STORY"
                      certification={{
                        ...previewData,
                        card: { template, colorIndex: 0, stickers: [] },
                      }}
                    />
                    {selected && (
                      <span className="absolute inset-0 rounded-[10px] border-[3px] border-gray-950" />
                    )}
                  </span>
                  <TileLabel selected={selected}>
                    {tTemplate(template)}
                  </TileLabel>
                </Button>
              );
            })}
          </div>
        </section>
      </main>

      <BottomActionBar className="border-t-0">
        {isTemplate ? (
          <CertifyCtaButton isLoading={formik.isSubmitting} onClick={onSubmit}>
            {t(hasFailed ? "retry" : "submit")}
          </CertifyCtaButton>
        ) : (
          <CertifyCtaButton disabled={!isPhoto} onClick={onDecorate}>
            {t("nextToDecorate")}
          </CertifyCtaButton>
        )}
      </BottomActionBar>
    </>
  );
};
