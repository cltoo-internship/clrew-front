import { useCallback, useEffect, useRef, useState } from "react";

import {
  COMMUNITY_FEED_PAGE_SIZE,
  CommunityFeedPost,
  CommunityScope,
} from "@/core/community/types";
import { getScopeKey } from "@/core/community/utils";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

interface CommunityFeedOptions {
  scope: CommunityScope;
  categoryName: string | null;
  enabled: boolean;
}

// 정보 나눠요 피드(E5-1). 범위와 말머리를 만족하는 글을 서버 페이징(20개씩)으로 이어 붙인다
export function useCommunityFeed({
  scope,
  categoryName,
  enabled,
}: CommunityFeedOptions) {
  const [posts, setPosts] = useState<CommunityFeedPost[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(enabled);
  const nextPageRef = useRef(0);
  const isFetchingRef = useRef(false);
  // 범위가 바뀐 뒤 늦게 도착한 이전 응답을 버린다
  const requestIdRef = useRef(0);

  const scopeKey = getScopeKey(scope);

  const fetchPage = useCallback(
    async (page: number) => {
      const requestId = requestIdRef.current;
      try {
        isFetchingRef.current = true;
        setIsLoading(true);
        const response = await CommunityAgent.getFeed({
          scope: scope.kind === "RACE" ? undefined : scope.kind,
          raceId: scope.kind === "RACE" ? scope.raceId : undefined,
          categoryName: categoryName ?? undefined,
          page,
          size: COMMUNITY_FEED_PAGE_SIZE,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.data) {
          const { content = [], last = true } = response.data;
          setPosts(current =>
            page === 0 ? content : [...current, ...content],
          );
          setHasMore(!last);
          nextPageRef.current = page + 1;
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      } finally {
        isFetchingRef.current = false;
        if (requestId === requestIdRef.current) setIsLoading(false);
      }
    },
    // scope 는 scopeKey 로 비교한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scopeKey, categoryName],
  );

  useEffect(() => {
    if (!enabled) return;
    requestIdRef.current += 1;
    nextPageRef.current = 0;
    setPosts([]);
    setHasMore(false);
    fetchPage(0);
  }, [enabled, fetchPage]);

  const loadMore = useCallback(() => {
    if (hasMore && !isFetchingRef.current) fetchPage(nextPageRef.current);
  }, [hasMore, fetchPage]);

  return { posts, isLoading, hasMore, loadMore };
}
