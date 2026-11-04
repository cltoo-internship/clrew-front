import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useElementImageShare } from "@/hooks/use-element-image-share";

const {
  createElementImageBlob,
  toast,
  showActionToast,
  downloadBlob,
  shareImageFile,
} = vi.hoisted(() => ({
  createElementImageBlob: vi.fn(),
  toast: vi.fn(),
  showActionToast: vi.fn(),
  downloadBlob: vi.fn(),
  shareImageFile: vi.fn(),
}));

vi.mock("@/util/element-image-util", () => ({ createElementImageBlob }));
vi.mock("@/util/share-util", () => ({ downloadBlob, shareImageFile }));
vi.mock("sonner", () => ({ toast }));
vi.mock("@/components/ui/action-toast", () => ({ showActionToast }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const FILE_NAME = "card.png";

const renderShareHook = () => {
  const node = document.createElement("div");
  return {
    node,
    ...renderHook(() =>
      useElementImageShare({ current: node }, { fileName: FILE_NAME }),
    ),
  };
};

describe("useElementImageShare", () => {
  const blob = new Blob(["png"], { type: "image/png" });

  beforeEach(() => {
    [
      createElementImageBlob,
      toast,
      showActionToast,
      downloadBlob,
      shareImageFile,
    ].forEach(fn => fn.mockReset());
    createElementImageBlob.mockResolvedValue(blob);
  });

  it("저장하기는 ref 요소를 이미지로 만들어 내려받고 안내한다", async () => {
    const { node, result } = renderShareHook();

    await act(() => result.current.share("SAVE"));

    expect(createElementImageBlob).toHaveBeenCalledWith(node, undefined);
    expect(downloadBlob).toHaveBeenCalledWith(blob, FILE_NAME);
    expect(showActionToast).toHaveBeenCalledWith({
      tone: "success",
      title: "saved",
    });
    expect(result.current.pendingTarget).toBeNull();
  });

  it("카톡은 파일 공유가 되면 저장하지 않고, 안 되면 저장으로 대신한다", async () => {
    const { result } = renderShareHook();

    shareImageFile.mockResolvedValue("shared");
    await act(() => result.current.share("KAKAO"));
    expect(downloadBlob).not.toHaveBeenCalled();

    shareImageFile.mockResolvedValue("unsupported");
    await act(() => result.current.share("KAKAO"));
    expect(downloadBlob).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledWith("shareUnsupported");
  });

  it("이미지를 못 만들면 실패를 안내한다", async () => {
    createElementImageBlob.mockRejectedValue(new Error("tainted canvas"));
    const { result } = renderShareHook();

    await act(() => result.current.share("INSTAGRAM"));

    expect(toast).toHaveBeenCalledWith("failed");
    expect(downloadBlob).not.toHaveBeenCalled();
  });
});
