import { Fragment } from "react";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { CommunityRaceOptionLabel } from "@/app/[locale]/(public)/community/_components/community-race-option";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { CommunityScope } from "@/core/community/types";
import { isSameScope } from "@/core/community/utils";

export interface CommunityScopeOption {
  scope: CommunityScope;
  label: string;
  // 개별 이벤트일 때만 있다
  startAt?: string;
}

interface CommunityScopeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 정보 나눠요 "이벤트 선택"(E5-5), 함께 달려요 "챌린지 선택"(991:53)
  title: string;
  options: CommunityScopeOption[];
  // 개별 이벤트 목록 위 라벨("관심 이벤트 3"). 없으면 그리지 않는다
  raceSectionLabel?: string;
  selected: CommunityScope;
  onSelect: (scope: CommunityScope) => void;
}

// 이벤트 범위 선택 시트. 고르면 바로 닫힌다
export const CommunityScopeSheet = ({
  open,
  onOpenChange,
  title,
  options,
  raceSectionLabel,
  selected,
  onSelect,
}: CommunityScopeSheetProps) => {
  const t = useTranslations("CommunityHome");
  const firstRaceIndex = options.findIndex(({ startAt }) => startAt);

  const select = (scope: CommunityScope) => {
    onSelect(scope);
    onOpenChange(false);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent className="max-h-[70dvh] overflow-y-auto rounded-t-20">
        <BottomSheetTitle className="pb-1.5 text-[17px] font-bold leading-normal">
          {title}
        </BottomSheetTitle>
        <BottomSheetDescription className="sr-only">
          {title}
        </BottomSheetDescription>
        <ul role="radiogroup">
          {options.map(({ scope, label, startAt }, index) => {
            const isSelected = isSameScope(scope, selected);
            return (
              <Fragment
                key={`${scope.kind}-${"raceId" in scope ? scope.raceId : ""}`}
              >
                {index === firstRaceIndex && raceSectionLabel && (
                  <li
                    aria-hidden="true"
                    className="pb-1 pt-4 text-body-regular-12 text-gray-400"
                  >
                    {raceSectionLabel}
                  </li>
                )}
                <li>
                  <Button
                    variant="ghost"
                    size="row"
                    fontSize={null}
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => select(scope)}
                    className="gap-2 border-b border-[#eee] text-[15px] font-normal leading-normal aria-checked:font-bold"
                  >
                    {startAt ? (
                      <CommunityRaceOptionLabel
                        name={label}
                        startAt={startAt}
                        endedLabel={t("ended")}
                      />
                    ) : (
                      <span className="min-w-0 flex-1 truncate text-left">
                        {label}
                      </span>
                    )}
                    {isSelected && <Check size={20} aria-hidden="true" />}
                  </Button>
                </li>
              </Fragment>
            );
          })}
        </ul>
      </BottomSheetContent>
    </BottomSheet>
  );
};
