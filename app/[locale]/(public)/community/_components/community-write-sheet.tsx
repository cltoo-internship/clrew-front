import { useState } from "react";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";

import { CommunityRaceOptionLabel } from "@/app/[locale]/(public)/community/_components/community-race-option";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RaceSearchParams } from "@/core/race/types";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

export interface CommunityWriteRace {
  raceId: number;
  name: string;
  startAt: string;
}

interface CommunityWriteSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 관심 이벤트(D-day 가까운 순, 종료는 맨 뒤). 없으면 검색만 보인다
  bookmarkedRaces: CommunityWriteRace[];
  onSelect: (raceId: number) => void;
}

// 글쓰기 이벤트 선택 시트(E5-1-3). [전체 이벤트] · [관심 이벤트] 범위에서 [+] 를 누르면 글을 쓸 이벤트를 고른다
export const CommunityWriteSheet = ({
  open,
  onOpenChange,
  bookmarkedRaces,
  onSelect,
}: CommunityWriteSheetProps) => {
  const t = useTranslations("CommunityHome");
  const [keyword, setKeyword] = useState("");
  const debouncedKeyword = useDebouncedValue(keyword.trim());
  const searchParams: RaceSearchParams = { keyword: debouncedKeyword };
  const { races: searchedRaces, isLoading } = useUpcomingRaces(
    searchParams,
    open && debouncedKeyword !== "",
  );
  const isSearching = debouncedKeyword !== "";
  const races: CommunityWriteRace[] = isSearching
    ? searchedRaces.map(({ id, name, startAt }) => ({
        raceId: id,
        name,
        startAt,
      }))
    : bookmarkedRaces;

  const changeOpen = (next: boolean) => {
    if (!next) setKeyword("");
    onOpenChange(next);
  };

  const select = (raceId: number) => {
    changeOpen(false);
    onSelect(raceId);
  };

  return (
    <BottomSheet open={open} onOpenChange={changeOpen}>
      <BottomSheetContent
        // 열자마자 검색창에 포커스가 가면 모바일 키보드가 올라와 관심 이벤트 목록을 가린다
        onOpenAutoFocus={e => e.preventDefault()}
        className="flex max-h-[80dvh] flex-col rounded-t-20"
      >
        <BottomSheetTitle className="pb-1.5 text-[17px] font-bold leading-normal">
          {t("writeSheetTitle")}
        </BottomSheetTitle>
        <BottomSheetDescription className="pb-4 pt-1 text-body-regular-12 text-gray-400">
          {t("writeSheetDescription")}
        </BottomSheetDescription>
        <Input
          variant="field"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          aria-label={t("writeSheetSearch")}
          placeholder={t("writeSheetSearch")}
          leftElement={<Search size={16} className="text-gray-500" />}
          className="h-11 rounded-[10px] bg-gray-50 placeholder:text-gray-500"
        />
        <div className="-mx-5 min-h-0 flex-1 overflow-y-auto px-5">
          {!isSearching && races.length > 0 && (
            <p className="pb-1 pt-4 text-body-regular-12 text-gray-400">
              {t("bookmarkedSection", { count: races.length })}
            </p>
          )}
          {isSearching && !isLoading && races.length === 0 && (
            <p className="py-6 text-center text-body-regular-14 text-gray-500">
              {t("writeSheetNoResult")}
            </p>
          )}
          <ul className={isSearching ? "pt-2" : undefined}>
            {races.map(({ raceId, name, startAt }) => (
              <li key={raceId}>
                <Button
                  variant="ghost"
                  size="row"
                  fontSize={null}
                  onClick={() => select(raceId)}
                  className="gap-2 border-b border-[#eee] py-3.5 text-[15px] font-normal leading-normal"
                >
                  <CommunityRaceOptionLabel
                    name={name}
                    startAt={startAt}
                    endedLabel={t("ended")}
                  />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
};
