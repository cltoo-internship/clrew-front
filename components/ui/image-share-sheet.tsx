"use client";

import { useRef } from "react";

import { useTranslations } from "next-intl";

import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ImageShareTargetTypes } from "@/core/share/enums";
import { useElementImageShare } from "@/hooks/use-element-image-share";
import { CardShareScreen } from "@/util/analytics-util";
import { cn } from "@/util/other-utils";

interface ImageShareSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fileName: string;
  imageWidth?: number;
  screen: CardShareScreen;
  // 미리보기 영역 너비 · 그림자 등. 이 영역이 그대로 이미지가 된다
  previewClassName?: string;
  children: React.ReactNode;
}

// 이미지 공유 시트(V7 기준). children 미리보기를 PNG 로 만들어 카톡 · 인스타그램 · 저장으로 보낸다
export const ImageShareSheet = ({
  open,
  onOpenChange,
  title,
  description,
  fileName,
  imageWidth,
  screen,
  previewClassName,
  children,
}: ImageShareSheetProps) => {
  const t = useTranslations("ImageShareSheet");
  const previewRef = useRef<HTMLDivElement>(null);
  const { pendingTarget, share } = useElementImageShare(previewRef, {
    fileName,
    imageWidth,
    screen,
  });

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent className="flex flex-col items-center gap-[18px] pb-[34px]">
        <div className="text-center">
          <BottomSheetTitle className="text-title-bold-18">
            {title}
          </BottomSheetTitle>
          {description && (
            <BottomSheetDescription className="mt-0.5 text-[13px] leading-[1.4] text-gray-500">
              {description}
            </BottomSheetDescription>
          )}
        </div>

        <div ref={previewRef} className={cn("w-[168px]", previewClassName)}>
          {children}
        </div>

        <ul className="flex w-full justify-between">
          {Object.values(ImageShareTargetTypes).map(({ value, icon }) => (
            <li key={value} className="w-20">
              <Button
                variant="ghost"
                size={null}
                fontSize={null}
                disabled={pendingTarget !== null}
                onClick={() => share(value)}
                className="w-full flex-col gap-2 text-[12px] font-medium leading-[1.4] text-gray-700 disabled:bg-transparent"
              >
                <img
                  src={icon}
                  alt=""
                  width={56}
                  height={56}
                  className={cn(pendingTarget === value && "animate-pulse")}
                />
                {t(value)}
              </Button>
            </li>
          ))}
        </ul>

        <BottomSheetClose asChild>
          <Button
            variant="secondary"
            size="lg"
            fontSize={null}
            className="h-[52px] rounded-12 text-[15px] font-bold text-gray-700"
          >
            {t("close")}
          </Button>
        </BottomSheetClose>
      </BottomSheetContent>
    </BottomSheet>
  );
};
