import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useAnalyticsUser } from "@/hooks/use-analytics-user";
import { trackEvent } from "@/util/analytics-util";

const profile = vi.hoisted(() => ({
  myProfile: null as { id: number } | null,
}));

vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));

const gtag = vi.fn();

const lastParams = () => gtag.mock.calls.at(-1)?.[2];

describe("useAnalyticsUser", () => {
  beforeEach(() => {
    gtag.mockClear();
    window.gtag = gtag;
    window.history.replaceState(null, "", "/ko/community");
    profile.myProfile = null;
  });

  it("비로그인이면 user_id 없이 is_logged_in false 를 붙인다", () => {
    renderHook(() => useAnalyticsUser());
    trackEvent("home_view", { type: "H1" });

    expect(lastParams()).toEqual({
      is_logged_in: false,
      user_id: undefined,
      source_screen: "/community",
      type: "H1",
    });
  });

  it("로그인하면 user_id 와 is_logged_in true 를 붙인다", () => {
    profile.myProfile = { id: 7 };
    renderHook(() => useAnalyticsUser());
    trackEvent("home_view", { type: "H2" });

    expect(lastParams()).toMatchObject({ user_id: 7, is_logged_in: true });
  });
});
