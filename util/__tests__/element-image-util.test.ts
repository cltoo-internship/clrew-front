import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

  describe("요소 안 사진 확인", () => {
    const PHOTO_URL = "https://media.test/photo.jpg?X-Amz-Signature=abc";
    const fetchMock = vi.fn<typeof fetch>();

    const nodeWithPhoto = () => {
      const card = document.createElement("div");
      Object.defineProperty(card, "offsetWidth", { value: 180 });
      const image = document.createElement("img");
      image.src = PHOTO_URL;
      card.append(image, image.cloneNode());
      return card;
    };

    beforeEach(() => {
      fetchMock.mockReset();
      vi.stubGlobal("fetch", fetchMock);
      toBlob.mockResolvedValue(new Blob(["png"]));
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("사진을 캐시 없이 한 번 읽고 정상이면 이미지를 만든다", async () => {
      fetchMock.mockResolvedValue(new Response("photo", { status: 200 }));

      await createElementImageBlob(nodeWithPhoto());

      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(PHOTO_URL, { cache: "no-store" });
      expect(toBlob).toHaveBeenCalledTimes(1);
    });

    it("사진 응답이 403 이면 reject 하고 이미지를 만들지 않는다", async () => {
      fetchMock.mockResolvedValue(new Response("expired", { status: 403 }));

      await expect(createElementImageBlob(nodeWithPhoto())).rejects.toThrow();

      expect(toBlob).not.toHaveBeenCalled();
    });

    it("사진을 읽지 못하면 reject 하고 이미지를 만들지 않는다", async () => {
      fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

      await expect(createElementImageBlob(nodeWithPhoto())).rejects.toThrow();

      expect(toBlob).not.toHaveBeenCalled();
    });

    it("사진이 없는 요소는 읽지 않고 만든다", async () => {
      await createElementImageBlob(node);

      expect(fetchMock).not.toHaveBeenCalled();
      expect(toBlob).toHaveBeenCalledTimes(1);
    });
  });
});
