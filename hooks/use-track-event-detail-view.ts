import { useEffect } from "react";

import { trackEvent } from "@/util/analytics-util";
import { resolveEventDetailSource } from "@/util/event-card-analytics-util";

// 이벤트 상세에 들어올 때마다 한 번 보낸다. 탭을 바꿔 쿼리만 바뀌면 다시 보내지 않는다
export function useTrackEventDetailView(raceId: number, from: string | null) {
  useEffect(() => {
    trackEvent("event_detail_view", {
      event_id: raceId,
      source: resolveEventDetailSource(from),
    });
    // from 은 들어올 때의 값만 본다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raceId]);
}
