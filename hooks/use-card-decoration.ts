import { useCallback, useEffect, useRef, useState } from "react";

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

  // 크게 보기: 스티커 시트를 내리고 캔버스를 화면에 꽉 차게 키운 상태.
  // 폰에서는 작은 캔버스 위에 두 손가락을 올리기 어려워서 크기·회전은 크게 본 상태에서 고치게 한다.
  // 뒤로가기 guard 는 effect 에서 한 번만 만드므로 최신 값을 ref 로도 들고 있는다
  const [isZoomed, setIsZoomed] = useState(false);
  const isZoomedRef = useRef(false);

  // 화면이 다시 그려지기 전에 pointermove 가 여러 번 와도 앞선 변경 위에 쌓는다
  const draftRef = useRef(draft);
  draftRef.current = draft;

  const commit = (next: CertificationCardDraft) => {
    draftRef.current = next;
    onDraftChange(next);
  };

  // 방금 붙인 스티커를 바로 키울 수 있도록 선택은 그대로 둔다
  const zoomIn = () => {
    isZoomedRef.current = true;
    setIsZoomed(true);
  };

  // 돌아온 작은 화면에서 점선 테두리 없이 완성된 카드를 보도록 선택을 푼다.
  // setState·ref 만 써서 참조가 바뀌지 않으므로 뒤로가기 guard effect 에서 그대로 부른다
  const zoomOut = useCallback(() => {
    isZoomedRef.current = false;
    setIsZoomed(false);
    setSelection(null);
  }, []);

  useEffect(() => {
    setBackGuard(() => {
      // 크게 보는 중이면 단계를 떠나지 않고 작은 화면으로만 돌아간다
      if (isZoomedRef.current) {
        zoomOut();
        return false;
      }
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
  }, [setBackGuard, zoomOut]);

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

  // 기록이 없는 초안이면 스타일을 고를 때 기본 위치로 붙인다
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
    changeRecordStyle,
    applyGesture,
    isZoomed,
    zoomIn,
    zoomOut,
    isExitConfirmOpen,
    setIsExitConfirmOpen,
    confirmExit,
    keepDecorating,
  };
}
