import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { shareUrl } from "@/util/share-util";

// 지금 보고 있는 페이지 주소를 공유한다. 공유 시트가 없는 브라우저면 링크를 복사한다
export function useShareCurrentPage(title: string) {
  const t = useTranslations("ShareCurrentPageButton");

  return async () => {
    if ((await shareUrl(window.location.href, title)) === "copied") {
      toast(t("linkCopied"));
    }
  };
}
