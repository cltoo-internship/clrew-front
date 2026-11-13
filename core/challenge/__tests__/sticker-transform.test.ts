import { describe, expect, it } from "vitest";

import {
  addCardSticker,
  applyStickerDrag,
  applyStickerPinch,
  MAX_CARD_STICKERS,
  removeCardSticker,
  resetCardDecoration,
  shouldConfirmDecorationExit,
} from "@/core/challenge/sticker-transform";
import {
  CardSticker,
  CertificationCardDraft,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";

const sticker: CardSticker = {
  stickerKey: "PROUD_1",
  x: 50,
  y: 50,
  scale: 1,
  rotation: 0,
};

const createDraft = (
  overrides: Partial<CertificationCardDraft> = {},
): CertificationCardDraft => ({
  template: "PHOTO",
  colorIndex: 0,
  record: DEFAULT_CARD_RECORD,
  stickers: [],
  ...overrides,
});

describe("applyStickerDrag", () => {
  it("움직인 만큼 x, y 를 옮긴다", () => {
    expect(applyStickerDrag(sticker, 10, -20)).toMatchObject({ x: 60, y: 30 });
  });

  it("x, y 를 0~100 으로 자른다", () => {
    expect(applyStickerDrag(sticker, 80, -80)).toMatchObject({ x: 100, y: 0 });
    expect(applyStickerDrag(sticker, -80, 80)).toMatchObject({ x: 0, y: 100 });
  });
});

describe("applyStickerPinch", () => {
  const start = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
  ] as const;

  it("간격이 2배면 scale 이 2배다", () => {
    const result = applyStickerPinch({ ...sticker, scale: 1.2 }, start, [
      { x: 0, y: 0 },
      { x: 200, y: 0 },
    ]);

    expect(result.scale).toBeCloseTo(2.4);
    expect(result.rotation).toBeCloseTo(0);
  });

  it("90도 돌면 rotation 이 90 늘어난다", () => {
    const result = applyStickerPinch({ ...sticker, rotation: 15 }, start, [
      { x: 0, y: 0 },
      { x: 0, y: 100 },
    ]);

    expect(result.rotation).toBeCloseTo(105);
    expect(result.scale).toBeCloseTo(1);
  });

  it("각도가 ±180 경계를 넘어도 돈 만큼만 더한다", () => {
    const result = applyStickerPinch(
      sticker,
      [
        { x: 100, y: 0 },
        { x: 0, y: 0 },
      ],
      [
        { x: 0, y: 100 },
        { x: 0, y: 0 },
      ],
    );

    expect(result.rotation).toBeCloseTo(90);
  });

  it("scale 을 0.3~3 으로 자른다", () => {
    const wide = [
      { x: 0, y: 0 },
      { x: 1000, y: 0 },
    ] as const;
    const narrow = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ] as const;

    expect(applyStickerPinch(sticker, start, wide).scale).toBe(3);
    expect(applyStickerPinch(sticker, start, narrow).scale).toBe(0.3);
  });

  it("두 손가락이 겹쳐 시작하면 scale 을 바꾸지 않는다", () => {
    const same = [
      { x: 10, y: 10 },
      { x: 10, y: 10 },
    ] as const;

    expect(applyStickerPinch(sticker, same, start).scale).toBe(1);
  });
});

describe("스티커 추가, 삭제", () => {
  it("스티커는 캔버스 가운데에 기본 크기로 추가한다", () => {
    expect(addCardSticker([], "WILL_1")).toEqual([
      { stickerKey: "WILL_1", x: 50, y: 50, scale: 1, rotation: 0 },
    ]);
  });

  it("4개째는 추가하지 않는다", () => {
    const stickers = Array.from({ length: MAX_CARD_STICKERS }, () => sticker);

    expect(MAX_CARD_STICKERS).toBe(3);
    expect(addCardSticker(stickers, "WILL_1")).toBe(stickers);
  });

  it("고른 스티커만 지운다", () => {
    const second = { ...sticker, stickerKey: "PROUD_2" };

    expect(removeCardSticker([sticker, second], 0)).toEqual([second]);
  });
});

describe("꾸미기 나가기", () => {
  it("스티커가 없고 기록을 옮기지 않았으면 확인하지 않는다", () => {
    expect(shouldConfirmDecorationExit(createDraft())).toBe(false);
  });

  it("기록 스타일만 바꿨으면 확인하지 않는다", () => {
    const record = {
      ...DEFAULT_CARD_RECORD,
      style: 2,
      color: "BLACK" as const,
    };

    expect(shouldConfirmDecorationExit(createDraft({ record }))).toBe(false);
  });

  it("스티커가 있으면 확인한다", () => {
    expect(
      shouldConfirmDecorationExit(createDraft({ stickers: [sticker] })),
    ).toBe(true);
  });

  it("기록을 지웠으면 확인한다", () => {
    expect(shouldConfirmDecorationExit(createDraft({ record: null }))).toBe(
      true,
    );
  });

  it("기록을 지웠으면 나갈 때 기본 기록으로 돌린다", () => {
    expect(resetCardDecoration(createDraft({ record: null })).record).toEqual(
      DEFAULT_CARD_RECORD,
    );
  });

  it.each([{ x: 40 }, { y: 40 }, { scale: 1.5 }, { rotation: 10 }])(
    "기록의 %o 가 바뀌었으면 확인한다",
    changed => {
      const record = { ...DEFAULT_CARD_RECORD, ...changed };

      expect(shouldConfirmDecorationExit(createDraft({ record }))).toBe(true);
    },
  );

  it("나가면 스티커와 기록 위치를 처음으로 돌리고 스타일은 유지한다", () => {
    const draft = createDraft({
      stickers: [sticker],
      record: {
        style: 2,
        color: "BLACK",
        x: 10,
        y: 20,
        scale: 2,
        rotation: 30,
      },
    });

    expect(resetCardDecoration(draft)).toEqual({
      ...draft,
      stickers: [],
      record: { ...DEFAULT_CARD_RECORD, style: 2, color: "BLACK" },
    });
  });
});
