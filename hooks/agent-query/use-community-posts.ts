import { useCallback, useEffect, useState } from "react";

import {
  CommunityPostSearchParams,
  CommunityPostSummary,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 백엔드 size 최대 50
const POST_PAGE_SIZE = 50;

export function useCommunityPosts(
  communityId: number,
  { communityPostCategoryId, keyword }: CommunityPostSearchParams,
) {
  const [posts, setPosts] = useState<CommunityPostSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await CommunityAgent.searchPosts(communityId, {
        communityPostCategoryId,
        keyword,
        page: 0,
        size: POST_PAGE_SIZE,
      });

      if (response.data) {
        setPosts(response.data.content);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [communityId, communityPostCategoryId, keyword]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return { posts, isLoading };
}
