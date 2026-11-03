"use client";

import { useState } from "react";

import { MoreHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { RaceDetail } from "@/core/race/types";
import { shareUrl } from "@/util/share-util";

export const RaceMoreMenu = ({ race }: { race: RaceDetail }) => {
  const t = useTranslations("RaceMoreMenu");
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const share = async () => {
    setIsSheetOpen(false);
    if ((await shareUrl(window.location.href, race.name)) === "copied") {
      toast(t("linkCopied"));
    }
  };

  return (
    <BottomSheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <BottomSheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("open")}>
          <MoreHorizontal size={22} />
        </Button>
      </BottomSheetTrigger>
      <BottomSheetContent aria-describedby={undefined}>
        <BottomSheetTitle className="py-2 text-center text-body-regular-12 text-gray-500">
          {race.name}
        </BottomSheetTitle>
        <Button
          variant="ghost"
          size="row"
          fontSize={null}
          onClick={share}
          className="text-body-medium-15"
        >
          {t("share")}
        </Button>
      </BottomSheetContent>
    </BottomSheet>
  );
};
