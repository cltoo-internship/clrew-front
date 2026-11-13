import { RefObject, useCallback, useState } from "react";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { showActionToast } from "@/components/ui/action-toast";
import { ImageShareTarget } from "@/core/share/enums";
import { CardShareScreen, trackEvent } from "@/util/analytics-util";
import { createElementImageBlob } from "@/util/element-image-util";
import { downloadBlob, shareImageFile } from "@/util/share-util";

// 웹에서는 인스타에 바로 올릴 수 없어서, 이미지를 저장한 뒤 인스타그램 앱을 연다
const INSTAGRAM_APP_URL = "instagram://story-camera";

interface ElementImageShareOptions {
  fileName: string;
  imageWidth?: number;
  screen: CardShareScreen;
}

// ref 요소를 PNG 로 만들어 카톡(OS 공유 시트) · 인스타그램 · 저장으로 보낸다. 공유할 화면이 늘면 이 훅을 그대로 쓴다
export function useElementImageShare(
  elementRef: RefObject<HTMLElement>,
  { fileName, imageWidth, screen }: ElementImageShareOptions,
) {
  const t = useTranslations("ImageShareSheet");
  const [pendingTarget, setPendingTarget] = useState<ImageShareTarget | null>(
    null,
  );

  const share = useCallback(
    async (target: ImageShareTarget) => {
      if (pendingTarget || !elementRef.current) return;
      if (target === "SAVE") {
        trackEvent("card_save", { screen });
      } else {
        trackEvent("card_share", {
          screen,
          channel: target === "KAKAO" ? "kakao" : "instagram",
        });
      }
      try {
        setPendingTarget(target);
        const blob = await createElementImageBlob(
          elementRef.current,
          imageWidth,
        );

        if (target === "KAKAO") {
          const file = new File([blob], fileName, { type: blob.type });
          if ((await shareImageFile(file)) === "shared") return;
          downloadBlob(blob, fileName);
          toast(t("shareUnsupported"));
          return;
        }

        downloadBlob(blob, fileName);
        showActionToast({ tone: "success", title: t("saved") });
        if (target === "INSTAGRAM") window.location.href = INSTAGRAM_APP_URL;
      } catch {
        toast(t("failed"));
      } finally {
        setPendingTarget(null);
      }
    },
    [elementRef, fileName, imageWidth, screen, pendingTarget, t],
  );

  return { pendingTarget, share };
}
