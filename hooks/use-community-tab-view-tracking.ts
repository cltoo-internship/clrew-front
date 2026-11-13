import { useEffect } from "react";

import { CommunityScope } from "@/core/community/types";
import { trackEvent } from "@/util/analytics-util";

export const toAnalyticsScope = (scope: CommunityScope) =>
  scope.kind === "RACE" ? `RACE:${scope.raceId}` : scope.kind;

export const toAnalyticsCategory = (category: string | null) =>
  category ?? "ALL";

// 커뮤니티 탭(E5)에서 탭이나 이벤트 범위가 바뀌어 화면이 다시 그려질 때마다 한 번 보낸다
export function useCommunityTabViewTracking({
  tab,
  scope,
  enabled,
}: {
  tab: "info" | "run";
  scope: CommunityScope;
  enabled: boolean;
}) {
  const analyticsScope = toAnalyticsScope(scope);

  useEffect(() => {
    if (enabled) {
      trackEvent("community_tab_view", { tab, scope: analyticsScope });
    }
  }, [enabled, tab, analyticsScope]);
}
