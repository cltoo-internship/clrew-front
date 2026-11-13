import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CommunityScope } from "@/core/community/types";
import {
  toAnalyticsCategory,
  toAnalyticsScope,
  useCommunityTabViewTracking,
} from "@/hooks/use-community-tab-view-tracking";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));

type Props = { tab: "info" | "run"; scope: CommunityScope; enabled: boolean };

const renderTracking = (initialProps: Props) =>
  renderHook((props: Props) => useCommunityTabViewTracking(props), {
    initialProps,
  });

describe("useCommunityTabViewTracking", () => {
  beforeEach(() => {
    trackEvent.mockReset();
  });

  it("범위를 문자열로 바꾼다", () => {
    expect(toAnalyticsScope({ kind: "ALL" })).toBe("ALL");
    expect(toAnalyticsScope({ kind: "BOOKMARKED" })).toBe("BOOKMARKED");
    expect(toAnalyticsScope({ kind: "RACE", raceId: 7 })).toBe("RACE:7");
    expect(toAnalyticsCategory(null)).toBe("ALL");
    expect(toAnalyticsCategory("후기")).toBe("후기");
  });

  it("준비되기 전에는 보내지 않는다", () => {
    renderTracking({ tab: "info", scope: { kind: "ALL" }, enabled: false });

    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("탭이나 범위가 바뀔 때만 다시 보낸다", () => {
    const { rerender } = renderTracking({
      tab: "info",
      scope: { kind: "ALL" },
      enabled: true,
    });
    rerender({ tab: "info", scope: { kind: "ALL" }, enabled: true });
    rerender({ tab: "run", scope: { kind: "ALL" }, enabled: true });
    rerender({ tab: "run", scope: { kind: "RACE", raceId: 3 }, enabled: true });

    expect(trackEvent.mock.calls).toEqual([
      ["community_tab_view", { tab: "info", scope: "ALL" }],
      ["community_tab_view", { tab: "run", scope: "ALL" }],
      ["community_tab_view", { tab: "run", scope: "RACE:3" }],
    ]);
  });
});
