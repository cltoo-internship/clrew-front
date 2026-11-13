import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useElementImageShare } from "@/hooks/use-element-image-share";

const {
  createElementImageBlob,
  toast,
  showActionToast,
  downloadBlob,
  shareImageFile,
  trackEvent,
} = vi.hoisted(() => ({
  createElementImageBlob: vi.fn(),
  toast: vi.fn(),
  showActionToast: vi.fn(),
  downloadBlob: vi.fn(),
  shareImageFile: vi.fn(),
  trackEvent: vi.fn(),
}));

vi.mock("@/util/element-image-util", () => ({ createElementImageBlob }));
vi.mock("@/util/share-util", () => ({ downloadBlob, shareImageFile }));
vi.mock("sonner", () => ({ toast }));
vi.mock("@/util/analytics-util", () => ({ trackEvent }));
vi.mock("@/components/ui/action-toast", () => ({ showActionToast }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

const FILE_NAME = "card.png";

const renderShareHook = () => {
  const node = document.createElement("div");
  return {
    node,
    ...renderHook(() =>
      useElementImageShare(
        { current: node },
        { fileName: FILE_NAME, screen: "V6" },
      ),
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
      trackEvent,
    ].forEach(fn => fn.mockReset());
    createElementImageBlob.mockResolvedValue(blob);
  });

  it("저장은 card_save, 카톡·인스타는 card_share 로 화면과 함께 보낸다", async () => {
    shareImageFile.mockResolvedValue("shared");
    const { result } = renderShareHook();

    await act(() => result.current.share("SAVE"));
    await act(() => result.current.share("KAKAO"));
    await act(() => result.current.share("INSTAGRAM"));

    expect(trackEvent.mock.calls).toEqual([
      ["card_save", { screen: "V6" }],
      ["card_share", { screen: "V6", channel: "kakao" }],
      ["card_share", { screen: "V6", channel: "instagram" }],
    ]);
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
