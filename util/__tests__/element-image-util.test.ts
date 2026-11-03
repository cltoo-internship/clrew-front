import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createElementImageBlob,
  STORY_IMAGE_WIDTH,
} from "@/util/element-image-util";

const { toBlob } = vi.hoisted(() => ({ toBlob: vi.fn() }));
vi.mock("html-to-image", () => ({ toBlob }));

describe("createElementImageBlob", () => {
  const node = document.createElement("div");
  Object.defineProperty(node, "offsetWidth", { value: 180 });

  beforeEach(() => toBlob.mockReset());

  it("요소 너비에 맞춰 원하는 너비(기본 1080px)로 만든다", async () => {
    const blob = new Blob(["png"]);
    toBlob.mockResolvedValue(blob);

    await expect(createElementImageBlob(node)).resolves.toBe(blob);
    expect(toBlob.mock.calls[0][1].pixelRatio).toBe(STORY_IMAGE_WIDTH / 180);

    await createElementImageBlob(node, 360);
    expect(toBlob.mock.calls[1][1].pixelRatio).toBe(2);
  });

  it("presigned URL 이 바뀌지 않도록 cacheBust 를 쓰지 않고 캐시만 건너뛴다", async () => {
    toBlob.mockResolvedValue(new Blob(["png"]));

    await createElementImageBlob(node);

    const options = toBlob.mock.calls[0][1];
    expect(options.cacheBust).toBeUndefined();
    expect(options.fetchRequestInit).toEqual({ cache: "no-store" });
  });

  it("빈 결과면 실패로 본다", async () => {
    toBlob.mockResolvedValue(null);
    await expect(createElementImageBlob(node)).rejects.toThrow();
  });
});
