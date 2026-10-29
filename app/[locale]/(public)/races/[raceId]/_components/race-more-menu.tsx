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
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { RaceDetail } from "@/core/race/types";
import { shareUrl } from "@/util/share-util";

interface RaceMoreMenuProps {
  race: RaceDetail;
  onLeave: () => Promise<void>;
}

export const RaceMoreMenu = ({ race, onLeave }: RaceMoreMenuProps) => {
  const t = useTranslations("RaceMoreMenu");
  const tCommon = useTranslations("Common");
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);

  const share = async () => {
    setIsSheetOpen(false);
    if ((await shareUrl(window.location.href, race.name)) === "copied") {
      toast(t("linkCopied"));
    }
  };

  const confirmLeave = async () => {
    setIsLeaveOpen(false);
    await onLeave();
  };

  return (
    <>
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
          {race.joinedByMe && (
            <Button
              variant="ghost"
              size="row"
              fontSize={null}
              onClick={() => {
                setIsSheetOpen(false);
                setIsLeaveOpen(true);
              }}
              className="text-body-medium-15 text-red-500"
            >
              {t("leave")}
            </Button>
          )}
        </BottomSheetContent>
      </BottomSheet>

      <ConfirmDialog
        open={isLeaveOpen}
        onOpenChange={setIsLeaveOpen}
        title={t("leaveTitle")}
        cancelLabel={tCommon("cancel")}
        confirmLabel={t("leaveConfirm")}
        onConfirm={confirmLeave}
        destructive
      >
        <ul className="list-inside list-disc space-y-1 rounded-8 bg-gray-25 p-3 text-body-regular-12">
          <li>{t("leaveNoticeList")}</li>
          <li>{t("leaveNoticeRecord")}</li>
          <li>{t("leaveNoticeReturn")}</li>
        </ul>
      </ConfirmDialog>
    </>
  );
};
