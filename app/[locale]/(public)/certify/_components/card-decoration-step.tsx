import { useRef, useState } from "react";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { CardDateContent } from "@/components/challenge/card/card-date-sticker";
import {
  CardRecordContent,
  CardRecordSticker,
} from "@/components/challenge/card/card-record-sticker";
import { CARD_STICKER_CLASS_NAME } from "@/components/challenge/card/card-sticker-layer";
import { PhotoCardBrand } from "@/components/challenge/card/templates/photo-template";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CardRecordColor } from "@/core/challenge/enums";
import {
  FEED_SAFE_AREA,
  MAX_CARD_STICKERS,
} from "@/core/challenge/sticker-transform";
import {
  getCardItemStyle,
  DATE_STICKERS,
  DateStickerKey,
  isDateStickerKey,
  isRenderableStickerKey,
  STICKER_CATALOG,
  isStickerKey,
  STICKER_CATEGORIES,
} from "@/core/challenge/stickers";
import {
  CardSticker,
  CertificationFormValues,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import { toCardPreviewData } from "@/core/challenge/utils";
import { useCardDecoration } from "@/hooks/use-card-decoration";
import { useStickerGesture } from "@/hooks/use-sticker-gesture";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

import type { FormikProps } from "formik";

const DECORATION_TABS = ["RECORD", "DATE", ...STICKER_CATEGORIES] as const;

type DecorationTab = (typeof DECORATION_TABS)[number];

const RECORD_COLORS: CardRecordColor[] = ["BLACK", "WHITE"];

const RECORD_CELLS = RECORD_COLORS.flatMap(color =>
  [1, 2, 3, 4].map(style => ({ style, color })),
);

const SAFE_AREA_LINES = [
  { name: "top", position: FEED_SAFE_AREA.top },
  { name: "bottom", position: FEED_SAFE_AREA.bottom },
];

const CELL_CLASS_NAME =
  "relative h-[62px] w-full overflow-hidden rounded-[10px]";

type CardItemTransform = Pick<CardSticker, "x" | "y" | "scale" | "rotation">;

interface CanvasItemProps {
  item: CardItemTransform;
  selected: boolean;
  onSelect: () => void;
  removeLabel?: string;
  onRemove?: () => void;
  children: React.ReactNode;
}

// 테두리와 [✕] 는 항목과 함께 커지지 않도록 scale 을 나눠 둔다
const CanvasItem = ({
  item,
  selected,
  onSelect,
  removeLabel,
  onRemove,
  children,
}: CanvasItemProps) => (
  <div
    data-card-item
    className="absolute w-max"
    style={getCardItemStyle(item)}
    onPointerDown={event => {
      if (event.isPrimary) onSelect();
    }}
    onClick={event => event.stopPropagation()}
  >
    {children}
    {selected && (
      <span
        className="pointer-events-none absolute border-dashed border-white"
        style={{
          inset: -6 / item.scale,
          borderWidth: 1.5 / item.scale,
          borderRadius: 6 / item.scale,
        }}
      >
        {onRemove && (
          <Button
            variant="ghost"
            size="icon-xs"
            fontSize={null}
            aria-label={removeLabel}
            className="pointer-events-auto absolute right-0 top-0 bg-white text-gray-950 before:absolute before:-inset-2.5"
            style={{
              transform: `translate(50%, -50%) scale(${1 / item.scale})`,
            }}
            onPointerDown={event => event.stopPropagation()}
            onClick={onRemove}
          >
            <X size={12} strokeWidth={3} />
          </Button>
        )}
      </span>
    )}
  </div>
);

interface CardDecorationStepProps {
  formik: FormikProps<CertificationFormValues>;
  imageUrl: string | null;
  setBackGuard: (guard: (() => boolean) | null) => void;
  hasFailed: boolean;
  onSubmit: () => void;
}

export const CardDecorationStep = ({
  formik,
  imageUrl,
  setBackGuard,
  hasFailed,
  onSubmit,
}: CardDecorationStepProps) => {
  const t = useTranslations("CardDecoration");
  const tCategory = useTranslations("CardDecoration.categories");
  const canvasRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<DecorationTab>("RECORD");
  const { values } = formik;
  const { draft } = values;
  const previewData = toCardPreviewData(values, imageUrl);

  const {
    selection,
    select,
    addSticker,
    removeSticker,
    removeRecord,
    changeRecordStyle,
    applyGesture,
    isExitConfirmOpen,
    setIsExitConfirmOpen,
    confirmExit,
    keepDecorating,
  } = useCardDecoration({
    draft,
    // 꾸미기 값은 검증 대상이 아닌데 제스처로 자주 바뀌므로 검증을 돌리지 않는다
    onDraftChange: next => changeFormikField(formik, "draft", next, false),
    setBackGuard,
  });
  const gestureHandlers = useStickerGesture(canvasRef, applyGesture);

  const attachSticker = (stickerKey: string) => {
    if (!addSticker(stickerKey)) {
      toast(t("stickerLimit", { max: MAX_CARD_STICKERS }));
    }
  };

  return (
    <div className="flex h-dvh flex-col">
      <CertifyProgress title={t("title")} current={3} />
      <main className="relative min-h-[240px] flex-1">
        {/* 시트가 캔버스를 덮지 않도록 남는 높이에 맞춰 줄인다. 높이가 충분하면 시안대로 폭의 55.38% 다.
            flex-1 요소를 컨테이너로 쓰면 cqh 가 0 으로 계산되어 absolute 로 크기를 정해 둔다 */}
        <div className="absolute inset-x-0 bottom-3.5 top-[29px] [container-type:size]">
          <div className="relative mx-auto aspect-[9/16] w-[min(55.38cqw,56.25cqh)] [container-type:inline-size]">
            <div
              ref={canvasRef}
              className="absolute inset-0 touch-none select-none overflow-hidden rounded-[4.11cqw] bg-gray-950"
              onClick={() => select(null)}
              {...gestureHandlers}
            >
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt=""
                  className="pointer-events-none absolute inset-0 size-full object-cover"
                />
              )}
              {draft.stickers.map((sticker, index) =>
                isRenderableStickerKey(sticker.stickerKey) ? (
                  <CanvasItem
                    key={index}
                    item={sticker}
                    selected={
                      selection?.kind === "sticker" && selection.index === index
                    }
                    onSelect={() => select({ kind: "sticker", index })}
                    removeLabel={t("removeSticker")}
                    onRemove={() => removeSticker(index)}
                  >
                    {isDateStickerKey(sticker.stickerKey) ? (
                      <CardDateContent
                        stickerKey={sticker.stickerKey}
                        runDate={previewData.runDate}
                      />
                    ) : isStickerKey(sticker.stickerKey) ? (
                      <img
                        src={STICKER_CATALOG[sticker.stickerKey].src}
                        alt=""
                        className={cn(
                          "pointer-events-none",
                          CARD_STICKER_CLASS_NAME,
                        )}
                      />
                    ) : null}
                  </CanvasItem>
                ) : null,
              )}
              {draft.record && (
                <CanvasItem
                  item={draft.record}
                  selected={selection?.kind === "record"}
                  onSelect={() => select({ kind: "record" })}
                  removeLabel={t("removeRecord")}
                  onRemove={removeRecord}
                >
                  <CardRecordContent record={draft.record} data={previewData} />
                </CanvasItem>
              )}
              {SAFE_AREA_LINES.map(({ name, position }) => (
                <div
                  key={name}
                  data-safe-area={name}
                  className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/50"
                  style={{ top: `${position}%` }}
                />
              ))}
              <PhotoCardBrand />
            </div>
          </div>
        </div>
      </main>

      <section className="sticky bottom-0 z-20 rounded-t-20 bg-white pb-safe pt-4 shadow-[0_-4px_16px_0_rgba(0,0,0,0.1)]">
        <div className="scrollbar-hide mx-5 flex gap-1.5 overflow-x-auto">
          {DECORATION_TABS.map(item => (
            <Chip
              key={item}
              variant="soft"
              size="xs"
              selected={tab === item}
              onClick={() => setTab(item)}
              className={cn(
                "h-[30px] px-3 text-label-medium-13",
                tab !== item && "bg-gray-50 text-gray-700",
              )}
            >
              {tCategory(item)}
            </Chip>
          ))}
        </div>

        <div className="mx-5 mt-3.5 grid grid-cols-4 gap-2.5">
          {tab === "RECORD"
            ? RECORD_CELLS.map(({ style, color }, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  size="tile"
                  fontSize={null}
                  aria-label={t("recordStyle", { number: index + 1 })}
                  onClick={() => changeRecordStyle(style, color)}
                  className={cn(
                    CELL_CLASS_NAME,
                    color === "WHITE" ? "bg-[#2b2b2b]" : "bg-[#f5f5f5]",
                  )}
                >
                  <span className="absolute left-1/2 top-1/2 block size-[110px] -translate-x-1/2 -translate-y-1/2 [container-type:inline-size]">
                    <CardRecordSticker
                      record={{
                        ...DEFAULT_CARD_RECORD,
                        style,
                        color,
                        x: 50,
                        y: 50,
                      }}
                      data={previewData}
                    />
                  </span>
                </Button>
              ))
            : tab === "DATE"
            ? (
                Object.entries(DATE_STICKERS) as [
                  DateStickerKey,
                  { color: string },
                ][]
              ).map(([stickerKey, { color }]) => (
                <Button
                  key={stickerKey}
                  variant="ghost"
                  size="tile"
                  fontSize={null}
                  aria-label={t("addSticker")}
                  onClick={() => attachSticker(stickerKey)}
                  className={cn(
                    CELL_CLASS_NAME,
                    color === "WHITE" ? "bg-[#2b2b2b]" : "bg-[#f5f5f5]",
                  )}
                >
                  <span className="absolute left-1/2 top-1/2 block size-[110px] -translate-x-1/2 -translate-y-1/2 [container-type:inline-size]">
                    <span className="absolute left-1/2 top-1/2 block w-max -translate-x-1/2 -translate-y-1/2">
                      <CardDateContent
                        stickerKey={stickerKey}
                        runDate={previewData.runDate}
                      />
                    </span>
                  </span>
                </Button>
              ))
            : Object.entries(STICKER_CATALOG)
                .filter(([, { category }]) => category === tab)
                .map(([stickerKey, { src }]) => (
                  <Button
                    key={stickerKey}
                    variant="ghost"
                    size="tile"
                    fontSize={null}
                    aria-label={t("addSticker")}
                    onClick={() => attachSticker(stickerKey)}
                    className={cn(CELL_CLASS_NAME, "bg-[#f5f5f5]")}
                  >
                    <img
                      src={src}
                      alt=""
                      className="max-h-[50px] max-w-[70px] object-contain"
                    />
                  </Button>
                ))}
        </div>

        <div className="px-5 pt-5">
          <CertifyCtaButton isLoading={formik.isSubmitting} onClick={onSubmit}>
            {t(hasFailed ? "retry" : "submit")}
          </CertifyCtaButton>
        </div>
      </section>

      <ConfirmDialog
        open={isExitConfirmOpen}
        onOpenChange={setIsExitConfirmOpen}
        title={t("exitTitle")}
        cancelLabel={t("exitLeave")}
        confirmLabel={t("exitContinue")}
        onCancel={confirmExit}
        onConfirm={keepDecorating}
      >
        <p className="whitespace-pre-line text-center">
          {t("exitDescription")}
        </p>
      </ConfirmDialog>
    </div>
  );
};
