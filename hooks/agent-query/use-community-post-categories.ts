import { useCallback, useEffect, useState } from "react";

import { CommunityPostCategory } from "@/core/community/types";
import { CommunityAgent } from "@/lib/agent/wrapper/community/community-agent";
import { handleApiErrorToast } from "@/util/error-utils";

export function useCommunityPostCategories(communityId: number | undefined) {
  const [categories, setCategories] = useState<CommunityPostCategory[]>([]);

  const fetchCategories = useCallback(async (id: number) => {
    try {
      const response = await CommunityAgent.getPostCategories(id);

      if (response.data) {
        setCategories(response.data);
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  }, []);

  useEffect(() => {
    if (communityId) fetchCategories(communityId);
  }, [communityId, fetchCategories]);

  return { categories };
}
