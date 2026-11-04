import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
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
