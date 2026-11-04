"use client";

import { useState } from "react";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { CheerEmoji, CheerEmojiTypes } from "@/core/challenge/enums";
import { CertificationReaction } from "@/core/challenge/legacy-types";

const CHEER_EMOJIS = Object.values(CheerEmojiTypes).map(({ value }) => value);

interface CheerReactionsProps {
  reactions: CertificationReaction[];
  onToggle: (emoji: CheerEmoji) => void;
}

export const CheerReactions = ({
  reactions,
  onToggle,
}: CheerReactionsProps) => {
  const t = useTranslations("CheerReactions");
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const findReaction = (emoji: CheerEmoji) =>
    reactions.find(r => r.emoji === emoji);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {reactions.map(reaction => (
          <Chip
            key={reaction.emoji}
            variant="cheer"
            size="xs"
            selected={reaction.reactedByMe}
            onClick={() => onToggle(reaction.emoji)}
          >
            <span aria-hidden="true" className="text-sm">
              {CheerEmojiTypes[reaction.emoji].optionLabel}
            </span>
            {reaction.count}
          </Chip>
        ))}
        <Chip
          variant="outline"
          size="xs"
          aria-expanded={isPickerOpen}
          onClick={() => setIsPickerOpen(open => !open)}
        >
          {t("cheer")}
        </Chip>
      </div>
      {isPickerOpen && (
        <Card asChild radius="12" padding="none" className="mt-2 p-3">
          <div>
            <p className="text-body-regular-12 text-gray-500">
              {t("pickerHint")}
            </p>
            <div role="group" className="mt-2 grid grid-cols-5 gap-1.5">
              {CHEER_EMOJIS.map(emoji => {
                const reaction = findReaction(emoji);
                return (
                  <Button
                    key={emoji}
                    variant="ghost"
                    size="tile"
                    aria-pressed={!!reaction?.reactedByMe}
                    onClick={() => onToggle(emoji)}
                    className="h-14 tabular-nums aria-pressed:bg-brand-100"
                  >
                    <span className="text-xl leading-none">
                      {CheerEmojiTypes[emoji].optionLabel}
                    </span>
                    <span className="mt-1 text-caption-semibold-11 text-gray-600">
                      {reaction?.count ?? 0}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
