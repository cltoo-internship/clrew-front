"use client";

import { Share } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { useShareCurrentPage } from "@/hooks/use-share-current-page";

export const ShareCurrentPageButton = ({ title }: { title: string }) => {
  const t = useTranslations("ShareCurrentPageButton");
  const shareCurrentPage = useShareCurrentPage(title);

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
