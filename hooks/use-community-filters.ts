import { useCallback, useEffect, useState } from "react";

import { CommunityScope } from "@/core/community/types";

const COMMUNITY_FILTERS_STORAGE_KEY = "clrew:community-filters";

// null 이면 기본 범위를 쓴다. 정보 나눠요와 함께 달려요가 따로 유지한다
interface CommunityFilters {
  infoScope: CommunityScope | null;
  infoCategory: string | null;
  runScope: CommunityScope | null;
}

const EMPTY_FILTERS: CommunityFilters = {
  infoScope: null,
  infoCategory: null,
  runScope: null,
};

const readFilters = (): CommunityFilters => {
  try {
    const raw = window.sessionStorage.getItem(COMMUNITY_FILTERS_STORAGE_KEY);
    return raw ? { ...EMPTY_FILTERS, ...JSON.parse(raw) } : EMPTY_FILTERS;
  } catch {
    return EMPTY_FILTERS;
  }
};

// 글을 보고 돌아와도 범위 · 말머리가 그대로이도록 세션에 둔다
export const useCommunityFilters = () => {
  const [filters, setFilters] = useState<CommunityFilters>(EMPTY_FILTERS);

  useEffect(() => {
    setFilters(readFilters());
  }, []);

  const updateFilters = useCallback((patch: Partial<CommunityFilters>) => {
    setFilters(current => {
      const next = { ...current, ...patch };
      window.sessionStorage.setItem(
        COMMUNITY_FILTERS_STORAGE_KEY,
        JSON.stringify(next),
      );
      return next;
    });
  }, []);

  return { filters, updateFilters };
};
