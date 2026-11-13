import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { usePostViewTracking } from "@/hooks/use-post-view-tracking";

const { trackEvent, takePendingAnalyticsContext } = vi.hoisted(() => ({
  trackEvent: vi.fn(),
  takePendingAnalyticsContext: vi.fn(),
}));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));
vi.mock("@/util/sessionstorage/analytics-sessionstorage", () => ({
  takePendingAnalyticsContext,
}));

type Props = {
  postId: number;
  raceId: number;
  category?: string;
  enabled: boolean;
};

const renderTracking = (initialProps: Props) =>
  renderHook(
    (props: Props) => usePostViewTracking(props),
    { initialProps },
  );

describe("usePostViewTracking", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("글을 불러오기 전에는 보내지 않는다", () => {
    renderTracking({ postId: 1, raceId: 7, enabled: false });

    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("불러오면 저장된 출처로 한 번만 보낸다", () => {
    takePendingAnalyticsContext.mockReturnValue("E5");
    const { rerender } = renderTracking({
      postId: 1,
      raceId: 7,
      enabled: false,
    });
    rerender({ postId: 1, raceId: 7, category: "후기", enabled: true });
    rerender({ postId: 1, raceId: 7, category: "후기", enabled: true });

    expect(trackEvent.mock.calls).toEqual([
      [
        "post_view",
        { post_id: 1, category: "후기", source: "E5", event_id: 7 },
      ],
    ]);
  });

  it("출처가 없으면 E1 로 보낸다", () => {
    takePendingAnalyticsContext.mockReturnValue(null);
    renderTracking({ postId: 2, raceId: 7, enabled: true });

    expect(trackEvent).toHaveBeenCalledWith("post_view", {
      post_id: 2,
      category: "",
      source: "E1",
      event_id: 7,
    });
  });
});
