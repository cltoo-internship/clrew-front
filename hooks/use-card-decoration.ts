import { useEffect, useRef, useState } from "react";

import { CardRecordColor } from "@/core/challenge/enums";
import {
  addCardSticker,
  applyStickerGesture,
  removeCardSticker,
  resetCardDecoration,
  shouldConfirmDecorationExit,
  StickerGesture,
} from "@/core/challenge/sticker-transform";
import { isStickerKey, STICKER_CATALOG } from "@/core/challenge/stickers";
import {
  CertificationCardDraft,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import { trackEvent } from "@/util/analytics-util";

export type CardDecorationSelection =
  | { kind: "record" }
  | { kind: "sticker"; index: number }
  | null;

interface UseCardDecorationParams {
  draft: CertificationCardDraft;
  onDraftChange: (draft: CertificationCardDraft) => void;
  setBackGuard: (guard: (() => boolean) | null) => void;
}

export function useCardDecoration({
  draft,
  onDraftChange,
  setBackGuard,
}: UseCardDecorationParams) {
  const [selection, setSelection] = useState<CardDecorationSelection>({
    kind: "record",
  });
  const [isExitConfirmOpen, setIsExitConfirmOpen] = useState(false);
  const isExitingRef = useRef(false);

  // 화면이 다시 그려지기 전에 pointermove 가 여러 번 와도 앞선 변경 위에 쌓는다
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const commit = (next: CertificationCardDraft) => {
    draftRef.current = next;
    onDraftChange(next);
  };

  useEffect(() => {
    setBackGuard(() => {
      if (
        isExitingRef.current ||
        !shouldConfirmDecorationExit(draftRef.current)
      ) {
        return true;
      }
      setIsExitConfirmOpen(true);
      return false;
    });
    return () => setBackGuard(null);
  }, [setBackGuard]);

  const addSticker = (stickerKey: string) => {
    const current = draftRef.current;
    const stickers = addCardSticker(current.stickers, stickerKey);
    if (stickers === current.stickers) return false;

    commit({ ...current, stickers });
    setSelection({ kind: "sticker", index: stickers.length - 1 });
    trackEvent("card_sticker_add", {
      category: isStickerKey(stickerKey)
        ? STICKER_CATALOG[stickerKey].category
        : "DATE",
      sticker_count: stickers.length,
    });
    return true;
  };

  const removeSticker = (index: number) => {
    const current = draftRef.current;

    commit({
      ...current,
      stickers: removeCardSticker(current.stickers, index),
    });
    setSelection(null);
  };

  const removeRecord = () => {
    commit({ ...draftRef.current, record: null });
    setSelection(null);
  };

  // 지운 기록은 스타일을 고르면 기본 위치로 다시 붙는다
  const changeRecordStyle = (style: number, color: CardRecordColor) => {
    const current = draftRef.current;

    commit({
      ...current,
      record: { ...(current.record ?? DEFAULT_CARD_RECORD), style, color },
    });
    setSelection({ kind: "record" });
  };

  const applyGesture = (gesture: StickerGesture) => {
    if (!selection) return;

    const current = draftRef.current;

    if (selection.kind === "record") {
      if (!current.record) return;

      commit({
        ...current,
        record: applyStickerGesture(current.record, gesture),
      });
      return;
    }

    commit({
      ...current,
      stickers: current.stickers.map((sticker, index) =>
        index === selection.index
          ? applyStickerGesture(sticker, gesture)
          : sticker,
      ),
    });
  };

  // 초기화한 뒤 history 를 한 칸 되돌리면 guard 를 통과해 카드 단계로 간다
  const confirmExit = () => {
    trackEvent("decorate_exit", { action: "exit" });
    isExitingRef.current = true;
    commit(resetCardDecoration(draftRef.current));
    setSelection(null);
    setIsExitConfirmOpen(false);
    window.history.back();
  };

  const keepDecorating = () => {
    trackEvent("decorate_exit", { action: "continue" });
    setIsExitConfirmOpen(false);
  };

  return {
    selection,
    select: setSelection,
    addSticker,
    removeSticker,
    removeRecord,
    changeRecordStyle,
    applyGesture,
    isExitConfirmOpen,
    setIsExitConfirmOpen,
    confirmExit,
    keepDecorating,
  };
}
