"use client";

import { useState } from "react";

import * as Popover from "@radix-ui/react-popover";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { CheerEmoji, CheerEmojiTypes } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";

const CHEER_EMOJIS = Object.values(CheerEmojiTypes).map(({ value }) => value);

interface CheerReactionsProps
  extends Pick<
    Certification,
    "reactions" | "firstReactorName" | "reactorCount"
  > {
  onToggle: (emoji: CheerEmoji) => void;
  requireLogin: (action?: () => void) => void;
}

export const CheerReactions = ({
  reactions,
  firstReactorName,
  reactorCount,
  onToggle,
  requireLogin,
}: CheerReactionsProps) => {
  const t = useTranslations("CheerReactions");
  const [isPickerOpen, setIsPickerOpen] = useState(false);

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
          <div className="flex flex-wrap items-center gap-1.5">
            {reactions.map(reaction => (
              <Chip
                key={reaction.emoji}
                variant="cheer"
                size="reaction"
                selected={reaction.reactedByMe}
                onClick={() => onToggle(reaction.emoji)}
              >
                <span className="text-[15px]">
                  {CheerEmojiTypes[reaction.emoji].optionLabel}
                </span>
                {reaction.count}
              </Chip>
            ))}
            <Popover.Trigger asChild>
              <Chip
                variant="outline"
                size="xs"
                className="h-[30px] text-label-semibold-12 font-bold"
              >
                {t("cheer")}
              </Chip>
            </Popover.Trigger>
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
            className="z-20 grid w-[var(--radix-popover-trigger-width)] grid-cols-10 gap-0.5 rounded-[28px] bg-white px-2.5 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.16)]"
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

      {reactorCount > 0 && firstReactorName && (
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
