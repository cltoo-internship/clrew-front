import { useCallback, useEffect, useState } from "react";

import { CommunityPostDetail } from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useCommunityPostDetail(
  communityId: number | undefined,
  postId: number,
) {
  const [post, setPost] = useState<CommunityPostDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPost = useCallback(
    async (id: number) => {
      try {
        setIsLoading(true);
        const response = await CommunityAgent.getPostDetail(id, postId);

        if (response.data) {
          setPost(response.data);
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      } finally {
        setIsLoading(false);
      }
    },
    [postId],
  );

  useEffect(() => {
    if (communityId) fetchPost(communityId);
  }, [communityId, fetchPost]);

  return { post, isLoading };
}
