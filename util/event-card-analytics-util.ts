import { EventCardSource, trackEvent } from "@/util/analytics-util";
import {
  savePendingAnalyticsContext,
  takePendingAnalyticsContext,
} from "@/util/sessionstorage/analytics-sessionstorage";

// 누른 화면을 이벤트 상세(event_detail_view)까지 넘긴다
export const trackEventCardClick = (raceId: number, source: EventCardSource) => {
  trackEvent("event_card_click", { event_id: raceId, source });
  savePendingAnalyticsContext("eventCardSource", source);
};

const FROM_SOURCES: Record<string, EventCardSource> = {
  community: "community",
  my: "my",
};

// 카드를 누르지 않고 들어온 경우(새로고침 · 공유 링크)는 from 쿼리로, 그것도 없으면 direct 다
export const resolveEventDetailSource = (from: string | null) =>
  takePendingAnalyticsContext("eventCardSource") ??
  (from ? FROM_SOURCES[from] : undefined) ??
  "direct";
