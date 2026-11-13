import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTrackEventDetailView } from "@/hooks/use-track-event-detail-view";
import { savePendingAnalyticsContext } from "@/util/sessionstorage/analytics-sessionstorage";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));

describe("useTrackEventDetailView", () => {
  beforeEach(() => {
    trackEvent.mockReset();
    sessionStorage.clear();
  });

  it("누른 카드의 출처를 한 번 꺼내 쓴다", () => {
    savePendingAnalyticsContext("eventCardSource", "search");

    renderHook(() => useTrackEventDetailView(7, null));

    expect(trackEvent).toHaveBeenCalledWith("event_detail_view", {
      event_id: 7,
      source: "search",
    });
    expect(sessionStorage.length).toBe(0);
  });

  it("출처가 없으면 from 쿼리로, 그것도 없으면 direct 로 보낸다", () => {
    renderHook(() => useTrackEventDetailView(7, "my"));
    renderHook(() => useTrackEventDetailView(8, null));

    expect(trackEvent).toHaveBeenNthCalledWith(1, "event_detail_view", {
      event_id: 7,
      source: "my",
    });
    expect(trackEvent).toHaveBeenNthCalledWith(2, "event_detail_view", {
      event_id: 8,
      source: "direct",
    });
  });

  it("같은 이벤트에서 다시 그려져도 한 번만 보낸다", () => {
    const { rerender } = renderHook(
      ({ from }) => useTrackEventDetailView(7, from),
      { initialProps: { from: null as string | null } },
    );
    rerender({ from: "community" });

    expect(trackEvent).toHaveBeenCalledTimes(1);
  });
});
