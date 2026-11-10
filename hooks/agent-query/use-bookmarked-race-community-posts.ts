import { useCallback, useEffect, useState } from "react";

import { BookmarkedRaceCommunityPosts } from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 커뮤니티 탭 정보 나눠요(E5-1). 로그인 API 라 비로그인(enabled=false)이면 부르지 않는다.
// 받기 전에는 null 이라 빈 목록과 구분한다
export function useBookmarkedRaceCommunityPosts(enabled: boolean) {
  const [bookmarkedRaceCommunityPosts, setBookmarkedRaceCommunityPosts] =
    useState<BookmarkedRaceCommunityPosts[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBookmarkedRaceCommunityPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await CommunityAgent.getBookmarkedRaceCommunityPosts();

      if (response.data) {
        setBookmarkedRaceCommunityPosts(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled) fetchBookmarkedRaceCommunityPosts();
  }, [enabled, fetchBookmarkedRaceCommunityPosts]);

  return { bookmarkedRaceCommunityPosts, isLoading };
}
