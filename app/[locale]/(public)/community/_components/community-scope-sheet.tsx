import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { DdayBadge } from "@/components/race/dday-badge";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { CommunityScope } from "@/core/community/types";
import { isSameScope } from "@/core/community/utils";
import { isRaceEnded } from "@/core/race/utils";

export interface CommunityScopeOption {
  scope: CommunityScope;
  label: string;
  // 개별 이벤트일 때만 있다
  startAt?: string;
}

interface CommunityScopeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: CommunityScopeOption[];
  selected: CommunityScope;
  onSelect: (scope: CommunityScope) => void;
}

// 이벤트 선택 시트(E5-5). 고르면 바로 닫힌다
export const CommunityScopeSheet = ({
  open,
  onOpenChange,
  options,
  selected,
  onSelect,
}: CommunityScopeSheetProps) => {
  const t = useTranslations("CommunityHome");

  const select = (scope: CommunityScope) => {
    onSelect(scope);
    onOpenChange(false);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent className="max-h-[70dvh] overflow-y-auto">
        <BottomSheetTitle className="py-3 text-title-bold-18">
          {t("scopeSheetTitle")}
        </BottomSheetTitle>
        <BottomSheetDescription className="sr-only">
          {t("scopeSheetTitle")}
        </BottomSheetDescription>
        <ul role="radiogroup">
          {options.map(({ scope, label, startAt }) => {
            const isSelected = isSameScope(scope, selected);
            return (
              <li
                key={`${scope.kind}-${"raceId" in scope ? scope.raceId : ""}`}
              >
                <Button
                  variant="ghost"
                  size="row"
                  fontSize={null}
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => select(scope)}
                  className="gap-2 text-label-medium-14 aria-checked:font-bold"
                >
                  {startAt &&
                    (isRaceEnded(startAt) ? (
                      <Tag className="h-auto px-1.5 py-px text-caption-semibold-11 text-gray-600">
                        {t("ended")}
                      </Tag>
                    ) : (
                      <DdayBadge startAt={startAt} />
                    ))}
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  {isSelected && <Check size={18} aria-hidden="true" />}
                </Button>
              </li>
            );
          })}
        </ul>
      </BottomSheetContent>
    </BottomSheet>
  );
};
