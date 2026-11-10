import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  DATE_STICKERS,
  isDateStickerKey,
  isRenderableStickerKey,
  isStickerKey,
  STICKER_CATALOG,
  STICKER_CATEGORIES,
} from "@/core/challenge/stickers";

describe("STICKER_CATALOG", () => {
  const stickers = Object.values(STICKER_CATALOG);

  it("24개이고 카테고리별 9, 4, 8, 3 개다", () => {
    const countByCategory = STICKER_CATEGORIES.map(
      category => stickers.filter(s => s.category === category).length,
    );

    expect(stickers).toHaveLength(24);
    expect(countByCategory).toEqual([9, 4, 8, 3]);
  });

  it("이미지가 겹치지 않고 모두 public 에 있다", () => {
    const sources = stickers.map(({ src }) => src);

    expect(new Set(sources).size).toBe(24);
    sources.forEach(src => {
      expect(existsSync(path.join(process.cwd(), "public", src))).toBe(true);
    });
  });

  it("isStickerKey 는 카탈로그에 있는 key 만 통과시킨다", () => {
    expect(isStickerKey("PROUD_9")).toBe(true);
    expect(isStickerKey("PROUD_10")).toBe(false);
    expect(isStickerKey("toString")).toBe(false);
  });
});

describe("DATE_STICKERS", () => {
  it("스타일 3종이 블랙 · 화이트로 6개다", () => {
    expect(Object.keys(DATE_STICKERS)).toEqual([
      "DATE_1_BLACK",
      "DATE_1_WHITE",
      "DATE_2_BLACK",
      "DATE_2_WHITE",
      "DATE_3_BLACK",
      "DATE_3_WHITE",
    ]);
  });

  it("날짜 key 는 이미지 key 와 구분하고 둘 다 그릴 수 있다", () => {
    expect(isDateStickerKey("DATE_2_WHITE")).toBe(true);
    expect(isDateStickerKey("DATE_4_BLACK")).toBe(false);
    expect(isDateStickerKey("toString")).toBe(false);
    expect(isStickerKey("DATE_1_BLACK")).toBe(false);
    expect(isRenderableStickerKey("DATE_1_BLACK")).toBe(true);
    expect(isRenderableStickerKey("PROUD_1")).toBe(true);
    expect(isRenderableStickerKey("UNKNOWN")).toBe(false);
  });
});
