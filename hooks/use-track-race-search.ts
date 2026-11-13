import { useEffect, useRef } from "react";

import { trackEvent } from "@/util/analytics-util";

interface RaceSearchResult {
  query: string;
  sort: string;
  resultCount: number;
  isLoading: boolean;
}

// 검색어 · 정렬마다 새 결과를 다 받은 뒤 한 번 보낸다. 바뀐 직후 렌더에는 아직 이전 결과가 남아 있어,
// 불러오기가 한 번 시작된 검색만 끝났을 때 보낸다
export function useTrackRaceSearch({
  query,
  sort,
  resultCount,
  isLoading,
}: RaceSearchResult) {
  const pendingKeyRef = useRef<string | null>(null);
  const key = `${sort}:${query}`;

  useEffect(() => {
    if (isLoading && query) pendingKeyRef.current = key;
  }, [isLoading, key, query]);

  useEffect(() => {
    if (isLoading || pendingKeyRef.current !== key) return;
    pendingKeyRef.current = null;
    trackEvent("search_submit", { query, result_count: resultCount, sort });
    if (resultCount === 0) trackEvent("search_no_result", { query, sort });
  }, [isLoading, key, query, resultCount, sort]);
}
