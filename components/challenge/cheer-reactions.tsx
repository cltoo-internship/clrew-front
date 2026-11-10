"use client";

import { useState } from "react";

import * as Popover from "@radix-ui/react-popover";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { CheerEmoji, CheerEmojiTypes } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { cn } from "@/util/other-utils";

const CHEER_EMOJIS = Object.values(CheerEmojiTypes).map(({ value }) => value);

interface CheerReactionsProps
  extends Pick<
    Certification,
    "reactions" | "firstReactorName" | "reactorCount"
  > {
  onToggle: (emoji: CheerEmoji) => void;
  requireLogin: (action?: () => void) => void;
  // overlay 는 사진 위에 얹는 반투명 막대다. 최초 응원자 문구 없이 칩만 보여 준다
  tone?: "default" | "overlay";
  // 인증이 마감된 대회는 응원을 보내거나 취소할 수 없다
  readOnly?: boolean;
}

export const CheerReactions = ({
  reactions,
  firstReactorName,
  reactorCount,
  onToggle,
  requireLogin,
  tone = "default",
  readOnly = false,
}: CheerReactionsProps) => {
  const t = useTranslations("CheerReactions");
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const isOverlay = tone === "overlay";

  const handlePickerOpenChange = (open: boolean) => {
    if (open) {
      requireLogin(() => setIsPickerOpen(true));
      return;
    }
    setIsPickerOpen(false);
  };

  return (
    <div>
      <Popover.Root open={isPickerOpen} onOpenChange={handlePickerOpenChange}>
        <Popover.Anchor asChild>
          <div
            className={cn(
              "flex flex-wrap items-center",
              isOverlay
                ? "gap-0.5 rounded-[20px] border border-[rgba(255,255,255,0.18)] bg-[rgba(0,0,0,0.45)] px-1.5 py-[5px]"
                : "gap-1.5",
            )}
          >
            {reactions.map(reaction => (
              <Chip
                key={reaction.emoji}
                variant={isOverlay ? "cheerOverlay" : "cheer"}
                size={isOverlay ? "reactionSm" : "reaction"}
                selected={reaction.reactedByMe}
                onClick={() => onToggle(reaction.emoji)}
                className={cn(readOnly && "pointer-events-none")}
              >
                <span className={isOverlay ? "text-[14px]" : "text-[15px]"}>
                  {CheerEmojiTypes[reaction.emoji].optionLabel}
                </span>
                {reaction.count}
              </Chip>
            ))}
            {!readOnly && (
              <Popover.Trigger asChild>
                <Chip
                  variant="outline"
                  size="xs"
                  className={cn(
                    "h-[30px] text-label-semibold-12 font-bold",
                    isOverlay &&
                      "ml-auto h-[26px] border-transparent bg-[rgba(255,255,255,0.16)] px-[9px] text-[11px] text-white",
                  )}
                >
                  {t("cheer")}
                </Chip>
              </Popover.Trigger>
            )}
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            role="group"
            aria-label={t("pickerLabel")}
            side="top"
            align="start"
            sideOffset={8}
            collisionPadding={8}
            onOpenAutoFocus={event => event.preventDefault()}
            onCloseAutoFocus={event => event.preventDefault()}
            className="z-[60] grid w-[var(--radix-popover-trigger-width)] grid-cols-10 gap-0.5 rounded-[28px] bg-white px-2.5 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.16)]"
          >
            {CHEER_EMOJIS.map(emoji => (
              <Button
                key={emoji}
                variant="ghost"
                size="icon-sm"
                aria-pressed={reactions.some(
                  reaction => reaction.emoji === emoji && reaction.reactedByMe,
                )}
                onClick={() => onToggle(emoji)}
                className="aspect-square h-auto w-full aria-pressed:bg-brand-100"
              >
                <span className="text-[20px] leading-none">
                  {CheerEmojiTypes[emoji].optionLabel}
                </span>
              </Button>
            ))}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {!isOverlay && reactorCount > 0 && firstReactorName && (
        <p className="mt-[5px] text-caption-regular-11 text-gray-500">
          {reactorCount === 1
            ? t("reactedOne", { name: firstReactorName })
            : t("reactedMany", {
                name: firstReactorName,
                count: reactorCount - 1,
              })}
        </p>
      )}
    </div>
  );
};
