import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MAX_CARD_STICKERS } from "@/core/challenge/sticker-transform";
import {
  CardSticker,
  CertificationCardDraft,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import { useCardDecoration } from "@/hooks/use-card-decoration";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));

const sticker: CardSticker = {
  stickerKey: "PROUD_1",
  x: 50,
  y: 50,
  scale: 1,
  rotation: 0,
};

const createDraft = (stickers: CardSticker[] = []): CertificationCardDraft => ({
  template: "PHOTO",
  colorIndex: 0,
  record: DEFAULT_CARD_RECORD,
  stickers,
});

const renderDecoration = (draft = createDraft()) => {
  const onDraftChange = vi.fn<(next: CertificationCardDraft) => void>();
  const setBackGuard = vi.fn<(guard: (() => boolean) | null) => void>();
  const view = renderHook(() =>
    useCardDecoration({ draft, onDraftChange, setBackGuard }),
  );
  return {
    ...view,
    onDraftChange,
    setBackGuard,
    lastDraft: () => onDraftChange.mock.lastCall?.[0],
    guard: () => setBackGuard.mock.lastCall?.[0],
  };
};

describe("useCardDecoration", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    trackEvent.mockReset();
  });

  it("처음에는 기록을 선택한 상태로 시작한다", () => {
    const { result } = renderDecoration();

    expect(result.current.selection).toEqual({ kind: "record" });
  });

  it("스티커를 추가하면 그 스티커를 선택한다", () => {
    const { result, lastDraft } = renderDecoration();

    act(() => {
      result.current.addSticker("WILL_1");
    });

    expect(lastDraft().stickers).toHaveLength(1);
    expect(result.current.selection).toEqual({ kind: "sticker", index: 0 });
    expect(trackEvent).toHaveBeenCalledWith("card_sticker_add", {
      category: "WILL",
      sticker_count: 1,
    });
  });

  it("개수가 넘치면 추가하지 않고 false 를 돌려준다", () => {
    const full = Array.from({ length: MAX_CARD_STICKERS }, () => sticker);
    const { result, onDraftChange } = renderDecoration(createDraft(full));

    let added = true;
    act(() => {
      added = result.current.addSticker("WILL_1");
    });

    expect(added).toBe(false);
    expect(onDraftChange).not.toHaveBeenCalled();
    expect(trackEvent).not.toHaveBeenCalled();
    expect(result.current.selection).toEqual({ kind: "record" });
  });

  it("다시 그려지기 전에 이어진 제스처도 누적한다", () => {
    const { result, lastDraft } = renderDecoration();

    act(() => {
      result.current.applyGesture({ type: "drag", dxPercent: 5, dyPercent: 0 });
      result.current.applyGesture({ type: "drag", dxPercent: 5, dyPercent: 0 });
    });

    expect(lastDraft().record?.x).toBe(60);
  });

  it("선택한 스티커만 움직인다", () => {
    const other = { ...sticker, stickerKey: "PROUD_2" };
    const { result, lastDraft } = renderDecoration(
      createDraft([sticker, other]),
    );

    act(() => {
      result.current.select({ kind: "sticker", index: 1 });
    });
    act(() => {
      result.current.applyGesture({
        type: "drag",
        dxPercent: 10,
        dyPercent: 10,
      });
    });

    expect(lastDraft().stickers).toEqual([sticker, { ...other, x: 60, y: 60 }]);
  });

  it("아무것도 선택하지 않았으면 제스처를 무시한다", () => {
    const { result, onDraftChange } = renderDecoration();

    act(() => {
      result.current.select(null);
    });
    act(() => {
      result.current.applyGesture({ type: "drag", dxPercent: 5, dyPercent: 5 });
    });

    expect(onDraftChange).not.toHaveBeenCalled();
  });

  it("스티커를 지우면 선택을 해제한다", () => {
    const { result, lastDraft } = renderDecoration(createDraft([sticker]));

    act(() => {
      result.current.select({ kind: "sticker", index: 0 });
    });
    act(() => {
      result.current.removeSticker(0);
    });

    expect(lastDraft().stickers).toEqual([]);
    expect(result.current.selection).toBeNull();
  });

  it("기록이 없으면 기록 제스처를 무시한다", () => {
    const { result, onDraftChange } = renderDecoration({
      ...createDraft(),
      record: null,
    });

    act(() => {
      result.current.applyGesture({ type: "drag", dxPercent: 5, dyPercent: 5 });
    });

    expect(onDraftChange).not.toHaveBeenCalled();
  });

  it("기록이 없는 초안은 스타일을 고르면 기본 위치로 붙는다", () => {
    const { result, lastDraft } = renderDecoration({
      ...createDraft(),
      record: null,
    });

    act(() => {
      result.current.changeRecordStyle(2, "BLACK");
    });

    expect(lastDraft().record).toEqual({
      ...DEFAULT_CARD_RECORD,
      style: 2,
      color: "BLACK",
    });
    expect(result.current.selection).toEqual({ kind: "record" });
  });

  it("기록 스타일을 바꿔도 위치를 유지하고 기록을 선택한다", () => {
    const record = { ...DEFAULT_CARD_RECORD, x: 20, y: 30 };
    const { result, lastDraft } = renderDecoration({
      ...createDraft(),
      record,
    });

    act(() => {
      result.current.select(null);
    });
    act(() => {
      result.current.changeRecordStyle(2, "BLACK");
    });

    expect(lastDraft().record).toEqual({
      ...record,
      style: 2,
      color: "BLACK",
    });
    expect(result.current.selection).toEqual({ kind: "record" });
  });

  it("꾸민 내용이 없으면 뒤로 갈 수 있다", () => {
    const { result, guard } = renderDecoration();

    let allowed = false;
    act(() => {
      allowed = guard()();
    });

    expect(allowed).toBe(true);
    expect(result.current.isExitConfirmOpen).toBe(false);
  });

  it("꾸민 내용이 있으면 뒤로 가지 않고 확인을 띄운다", () => {
    const { result, guard } = renderDecoration(createDraft([sticker]));

    let allowed = true;
    act(() => {
      allowed = guard()();
    });

    expect(allowed).toBe(false);
    expect(result.current.isExitConfirmOpen).toBe(true);
  });

  it("나가기를 고르면 초기화하고 한 단계 뒤로 간다", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { result, lastDraft, guard } = renderDecoration(
      createDraft([sticker]),
    );

    act(() => {
      guard()();
    });
    act(() => {
      result.current.confirmExit();
    });

    expect(lastDraft().stickers).toEqual([]);
    expect(result.current.isExitConfirmOpen).toBe(false);
    expect(back).toHaveBeenCalledOnce();
    expect(guard()()).toBe(true);
    expect(trackEvent).toHaveBeenCalledWith("decorate_exit", {
      action: "exit",
    });
  });

  it("계속 꾸미기를 고르면 확인창만 닫는다", () => {
    const { result, guard, onDraftChange } = renderDecoration(
      createDraft([sticker]),
    );

    act(() => {
      guard()();
    });
    act(() => {
      result.current.keepDecorating();
    });

    expect(result.current.isExitConfirmOpen).toBe(false);
    expect(onDraftChange).not.toHaveBeenCalled();
    expect(trackEvent).toHaveBeenCalledWith("decorate_exit", {
      action: "continue",
    });
  });

  it("크게 보기로 바꿔도 방금 고른 스티커 선택은 그대로 둔다", () => {
    const { result } = renderDecoration();

    act(() => {
      result.current.addSticker("WILL_1");
    });
    act(() => {
      result.current.zoomIn();
    });

    expect(result.current.isZoomed).toBe(true);
    expect(result.current.selection).toEqual({ kind: "sticker", index: 0 });
  });

  it("크게 보기를 닫으면 선택을 푼다", () => {
    const { result } = renderDecoration();

    act(() => {
      result.current.zoomIn();
    });
    act(() => {
      result.current.zoomOut();
    });

    expect(result.current.isZoomed).toBe(false);
    expect(result.current.selection).toBeNull();
  });

  it("크게 보는 중 뒤로가기는 작은 화면으로만 돌아가고 나가기 확인을 띄우지 않는다", () => {
    const { result, guard } = renderDecoration(createDraft([sticker]));

    act(() => {
      result.current.zoomIn();
    });

    let allowed = true;
    act(() => {
      allowed = guard()();
    });

    expect(allowed).toBe(false);
    expect(result.current.isZoomed).toBe(false);
    expect(result.current.isExitConfirmOpen).toBe(false);

    // 작은 화면에서 한 번 더 뒤로 가면 원래대로 나가기 확인을 띄운다
    act(() => {
      guard()();
    });

    expect(result.current.isExitConfirmOpen).toBe(true);
  });

  it("언마운트하면 guard 를 해제한다", () => {
    const { unmount, setBackGuard } = renderDecoration();

    unmount();

    expect(setBackGuard).toHaveBeenLastCalledWith(null);
  });
});
