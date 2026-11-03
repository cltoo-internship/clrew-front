import { useCallback, useEffect, useState } from "react";

import {
  MyCommentedPost,
  MyCommunityActivityTab,
  MyCommunityPost,
} from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

// 백엔드 size 최대 50
const MY_POST_PAGE_SIZE = 50;

// 탭마다 내가 쓴 글 / 댓글 단 글을 따로 부른다
export function useMyCommunityPosts(
  tab: MyCommunityActivityTab,
  enabled: boolean,
) {
  const [posts, setPosts] = useState<MyCommunityPost[]>([]);
  const [commentedPosts, setCommentedPosts] = useState<MyCommentedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    const params = { page: 0, size: MY_POST_PAGE_SIZE };
    try {
      setIsLoading(true);
      if (tab === "posts") {
        const response = await CommunityAgent.getMyPosts(params);
        if (response.data) setPosts(response.data.content);
        if (response.error) handleApiErrorToast(response.error);
      } else {
        const response = await CommunityAgent.getMyCommentedPosts(params);
        if (response.data) setCommentedPosts(response.data.content);
        if (response.error) handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    } finally {
      setIsLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    if (enabled) fetchPosts();
  }, [enabled, fetchPosts]);

  return { posts, commentedPosts, isLoading };
}
