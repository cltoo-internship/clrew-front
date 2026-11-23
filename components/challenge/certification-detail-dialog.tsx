"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Share } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import { CheerReactions } from "@/components/challenge/cheer-reactions";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DialogOverlay } from "@/components/ui/dialog-overlay";
import { CheerEmoji } from "@/core/challenge/enums";
import { Certification } from "@/core/challenge/types";
import { LoginPromptTrigger } from "@/util/analytics-util";
import { formatMonthDayWithWeekday } from "@/util/date-util";

interface CertificationDetailDialogProps {
  certification: Certification | null;
  open: boolean;
  onClose: () => void;
  onShare: () => void;
  onToggleReaction: (emoji: CheerEmoji) => void;
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
  // 인증이 마감된 대회는 응원을 보내거나 취소할 수 없다
  readOnly?: boolean;
}

// 공개 단건 API 가 없어 목록의 인증을 그대로 받는다. 응원 상태는 목록을 가진 탭에서 내려 받아 항상 같다.
// 내 인증이면 [공유하기], 다른 러너의 인증이면 [＋ 응원] 을 둔다. 내 인증에서는 받은 응원을 보기만 한다
export const CertificationDetailDialog = ({
  certification,
  open,
  onClose,
  onShare,
  onToggleReaction,
  requireLogin,
  readOnly = false,
}: CertificationDetailDialogProps) => {
  const t = useTranslations("CertificationDetailDialog");

  if (!certification) return null;

  const {
    memberName,
    runDate,
    mine,
    reactions,
    firstReactorName,
    reactorCount,
  } = certification;
  const canCheer = !mine && !readOnly;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={nextOpen => {
        if (!nextOpen) onClose();
      }}
    >
      <Dialog.Portal>
        <DialogOverlay />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-50 w-[min(78vw,calc((100dvh-48px)*9/16),340px)] -translate-x-1/2 -translate-y-1/2 data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <CertificationCard certification={certification} ratio="STORY" />

          <div className="absolute left-3 top-3 flex max-w-[calc(100%-72px)] items-center gap-2 rounded-full bg-[rgba(0,0,0,0.55)] py-1.5 pl-1.5 pr-3.5">
            <Avatar name={memberName ?? null} size={32} />
            <div className="min-w-0">
              <Dialog.Title className="truncate text-title-bold-16 text-white">
                {memberName}
              </Dialog.Title>
              <p className="text-caption-regular-11 tabular-nums text-gray-200">
                {t("runDate", { date: formatMonthDayWithWeekday(runDate) })}
              </p>
            </div>
          </div>

          <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5">
            {/* 응원할 수 없고 받은 응원도 없으면 빈 막대만 남으므로 그리지 않는다 */}
            {(canCheer || reactions.length > 0) && (
              <div className="min-w-0 flex-1">
                <CheerReactions
                  tone="overlay"
                  reactions={reactions}
                  firstReactorName={firstReactorName}
                  reactorCount={reactorCount}
                  onToggle={onToggleReaction}
                  requireLogin={requireLogin}
                  readOnly={!canCheer}
                />
              </div>
            )}
            {mine && (
              <Button
                variant="line"
                size={null}
                fontSize={null}
                onClick={onShare}
                // 카드 색(연두 · 검정 · 사진)과 상관없이 보이도록 흰 바탕에 그림자를 둔다
                className="ml-auto h-[38px] shrink-0 gap-1 rounded-full border-transparent px-3.5 text-[13px] font-bold leading-normal shadow-[0_2px_8px_rgba(0,0,0,0.25)]"
              >
                <Share size={16} strokeWidth={2.4} aria-hidden="true" />
                {t("share")}
              </Button>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
