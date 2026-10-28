"use client";

import { useState } from "react";

import { SmilePlus } from "lucide-react";
import { useTranslations } from "next-intl";

import { CheerEmoji, CheerEmojiTypes } from "@/core/challenge/enums";
import { CertificationReaction } from "@/core/challenge/types";
import { cn } from "@/util/other-utils";

const CHEER_EMOJIS = Object.keys(CheerEmojiTypes) as CheerEmoji[];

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
  const reactedEmojis = new Set(
    reactions.filter(r => r.reactedByMe).map(r => r.emoji),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        {reactions.map(reaction => (
          <button
            key={reaction.emoji}
            type="button"
            aria-pressed={reaction.reactedByMe}
            onClick={() => onToggle(reaction.emoji)}
            className={cn(
              "flex h-[30px] items-center gap-1 rounded-full px-2.5 text-[13px] font-semibold tabular-nums",
              reaction.reactedByMe
                ? "bg-gray-950 text-white"
                : "bg-gray-25 text-gray-700",
            )}
          >
            <span aria-hidden="true" className="text-[14px]">
              {CheerEmojiTypes[reaction.emoji].optionLabel}
            </span>
            {reaction.count}
          </button>
        ))}
        <button
          type="button"
          aria-label={t("pickEmoji")}
          aria-expanded={isPickerOpen}
          onClick={() => setIsPickerOpen(open => !open)}
          className="grid size-[30px] place-items-center rounded-full border border-gray-100 text-gray-600"
        >
          <SmilePlus size={17} />
        </button>
      </div>
      {isPickerOpen && (
        <div
          role="menu"
          className="mt-2 grid grid-cols-5 gap-1 rounded-[14px] bg-white p-2 shadow-[0_4px_12px_rgba(2,2,2,0.1),0_12px_32px_rgba(2,2,2,0.1)]"
        >
          {CHEER_EMOJIS.map(emoji => (
            <button
              key={emoji}
              type="button"
              role="menuitemcheckbox"
              aria-checked={reactedEmojis.has(emoji)}
              onClick={() => {
                onToggle(emoji);
                setIsPickerOpen(false);
              }}
              className={cn(
                "h-10 rounded-[10px] text-[20px]",
                reactedEmojis.has(emoji) && "bg-brand-100",
              )}
            >
              {CheerEmojiTypes[emoji].optionLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
