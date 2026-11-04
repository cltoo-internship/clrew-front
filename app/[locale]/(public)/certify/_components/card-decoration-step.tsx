import { useRef, useState } from "react";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  CardDecorationView,
  CertificationCard,
} from "@/components/challenge/certification-card";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { UnderlineTabs } from "@/components/ui/underline-tabs";
import { CardDecorationKind } from "@/core/challenge/legacy-enums";
import {
  CardDecoration,
  CertificationCardData,
} from "@/core/challenge/legacy-types";

const STICKERS = ["🏃", "🔥", "🎉", "💪", "⭐", "🥇", "👟", "❤️", "🌙", "☀️"];

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

interface CardDecorationStepProps {
  cardData: CertificationCardData;
  onDecorationsChange: (decorations: CardDecoration[]) => void;
  onDone: () => void;
}

export const CardDecorationStep = ({
  cardData,
  onDecorationsChange,
  onDone,
}: CardDecorationStepProps) => {
  const t = useTranslations("CardDecoration");
  const decorations = cardData.card.decorations;
  const containerRef = useRef<HTMLDivElement>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [kind, setKind] = useState<CardDecorationKind>("BUBBLE");
  const [customText, setCustomText] = useState("");

  const add = (decorationKind: CardDecorationKind, text: string) =>
    onDecorationsChange([
      ...decorations,
      { kind: decorationKind, text, x: 50, y: 30 },
    ]);

  const remove = (index: number) =>
    onDecorationsChange(decorations.filter((_, i) => i !== index));

  const moveDragging = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (draggingIndex === null || !rect) return;
    const x = clampPercent(((e.clientX - rect.left) / rect.width) * 100);
    const y = clampPercent(((e.clientY - rect.top) / rect.height) * 100);
    onDecorationsChange(
      decorations.map((d, i) => (i === draggingIndex ? { ...d, x, y } : d)),
    );
  };

  const addCustomBubble = () => {
    if (!customText.trim()) return;
    add("BUBBLE", customText.trim());
    setCustomText("");
  };

  return (
    <div className="flex flex-1 flex-col bg-gray-950 text-white">
      <NavBar
        title={t("title")}
        onBack={onDone}
        className="bg-gray-950 text-white"
      />
      <main className="flex-1 pb-6">
        <div
          ref={containerRef}
          onPointerMove={moveDragging}
          onPointerUp={() => setDraggingIndex(null)}
          className="relative mx-auto mt-3 w-3/5 touch-none [container-type:inline-size]"
        >
          <CertificationCard
            certification={{
              ...cardData,
              card: { ...cardData.card, decorations: [] },
            }}
          />
          {decorations.map((decoration, index) => (
            <div
              key={index}
              onPointerDown={e => {
                containerRef.current?.setPointerCapture(e.pointerId);
                setDraggingIndex(index);
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-move outline-dashed outline-1 outline-brand-500"
              style={{ left: `${decoration.x}%`, top: `${decoration.y}%` }}
            >
              <CardDecorationView decoration={decoration} />
              <Button
                variant="neon"
                size="icon-xs"
                aria-label={t("remove")}
                onPointerDown={e => e.stopPropagation()}
                onClick={() => remove(index)}
                className="absolute -right-2 -top-2"
              >
                <X size={12} strokeWidth={3} />
              </Button>
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-body-regular-12 text-gray-400">
          {t("dragHint")}
        </p>

        <div className="mt-4 rounded-t-24 bg-white pb-4 text-gray-950">
          <UnderlineTabs<CardDecorationKind>
            tabs={[
              { value: "BUBBLE", label: t("bubbleTab") },
              { value: "STICKER", label: t("stickerTab") },
            ]}
            value={kind}
            onChange={setKind}
            className="rounded-t-24"
          />
          {kind === "BUBBLE" ? (
            <div className="px-5 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {(t.raw("bubblePresets") as string[]).map(text => (
                  <Chip key={text} onClick={() => add("BUBBLE", text)}>
                    {text}
                  </Chip>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  variant="filled"
                  value={customText}
                  onChange={e => setCustomText(e.target.value)}
                  placeholder={t("customPlaceholder")}
                  aria-label={t("customPlaceholder")}
                  containerClassName="min-w-0 flex-1"
                  className="h-10 px-3 text-body-regular-14"
                />
                <Button
                  variant="ink"
                  size="sm"
                  fontSize="14_bold"
                  disabled={!customText.trim()}
                  onClick={addCustomBubble}
                >
                  {t("add")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2 px-5 pt-3">
              {STICKERS.map(sticker => (
                <Button
                  key={sticker}
                  variant="secondary"
                  size="tile"
                  fontSize={null}
                  onClick={() => add("STICKER", sticker)}
                  className="h-12 bg-gray-25 text-2xl"
                >
                  {sticker}
                </Button>
              ))}
            </div>
          )}
        </div>
      </main>

      <div className="sticky bottom-0 bg-gray-950 px-5 pb-safe pt-3">
        <Button variant="neon" size="lg" onClick={onDone}>
          {t("done")}
        </Button>
      </div>
    </div>
  );
};
