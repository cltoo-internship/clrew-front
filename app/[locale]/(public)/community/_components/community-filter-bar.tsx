import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Chip } from "@/components/ui/chip";
import { COMMUNITY_FEED_CATEGORY_NAMES } from "@/core/community/types";

interface CommunityFilterBarProps {
  scopeLabel: string;
  onOpenScope: () => void;
  // null 이면 말머리 칩을 그리지 않는다(함께 달려요)
  category?: string | null | undefined;
  showCategories: boolean;
  onSelectCategory: (category: string | null) => void;
}

// 필터 한 줄(E5): 검정 드롭다운 칩 = 이벤트 범위, 구분선 뒤 칩 = 게시물 말머리
export const CommunityFilterBar = ({
  scopeLabel,
  onOpenScope,
  category = null,
  showCategories,
  onSelectCategory,
}: CommunityFilterBarProps) => {
  const t = useTranslations("CommunityHome");

  return (
    <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto bg-white px-5 py-3">
      <Chip variant="dropdown" size={null} onClick={onOpenScope}>
        <span className="max-w-[160px] truncate">{scopeLabel}</span>
        <ChevronDown size={14} strokeWidth={2.4} aria-hidden="true" />
      </Chip>
      {showCategories && (
        <>
          <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[#ddd]" />
          <Chip
            variant="filter"
            size={null}
            selected={category === null}
            onClick={() => onSelectCategory(null)}
          >
            {t("categoryAll")}
          </Chip>
          {COMMUNITY_FEED_CATEGORY_NAMES.map(name => (
            <Chip
              key={name}
              variant="filter"
              size={null}
              selected={category === name}
              onClick={() => onSelectCategory(name)}
            >
              {name}
            </Chip>
          ))}
        </>
      )}
    </div>
  );
};
