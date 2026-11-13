import { useEffect, useRef } from "react";

import { trackEvent } from "@/util/analytics-util";
import { takePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

// 게시글 상세를 연 출처(E1 이벤트 상세 · E5 커뮤니티 탭)와 함께 글을 불러온 뒤 한 번 보낸다
export function usePostViewTracking({
  postId,
  raceId,
  category,
  enabled,
}: {
  postId: number;
  raceId: number;
  category: string | undefined;
  enabled: boolean;
}) {
  const categoryRef = useRef(category);
  categoryRef.current = category;

  useEffect(() => {
    if (!enabled) return;
    trackEvent("post_view", {
      post_id: postId,
      category: categoryRef.current ?? "",
      source: takePendingAnalyticsContext("postViewSource") ?? "E1",
      event_id: raceId,
    });
  }, [enabled, postId, raceId]);
}
