"use client";

import { Share } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { shareUrl } from "@/util/share-util";

// 지금 보고 있는 페이지 주소를 공유한다
export const ShareCurrentPageButton = ({ title }: { title: string }) => {
  const t = useTranslations("ShareCurrentPageButton");

  const shareCurrentPage = async () => {
    if ((await shareUrl(window.location.href, title)) === "copied") {
      toast(t("linkCopied"));
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("share")}
      onClick={shareCurrentPage}
    >
      <Share size={22} />
    </Button>
  );
};
