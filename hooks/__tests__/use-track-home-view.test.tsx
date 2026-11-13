import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getHomeType, useTrackHomeView } from "@/hooks/use-track-home-view";

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }));

vi.mock("@/util/analytics-util", () => ({ trackEvent }));

const guest = {
  isLoggedIn: false,
  challengeRaceCount: 0,
  bookmarkedChallengeCount: 0,
};

describe("getHomeType", () => {
  it("비로그인은 H1 이다", () => {
    expect(getHomeType({ ...guest, challengeRaceCount: 2 })).toBe("H1");
  });

  it("챌린지에 참여 중이면 H2 다", () => {
    expect(
      getHomeType({
        isLoggedIn: true,
        challengeRaceCount: 1,
        bookmarkedChallengeCount: 3,
      }),
    ).toBe("H2");
  });

  it("참여 중인 챌린지 없이 관심 이벤트 챌린지만 있으면 H2-1 이다", () => {
    expect(
      getHomeType({
        isLoggedIn: true,
        challengeRaceCount: 0,
        bookmarkedChallengeCount: 1,
      }),
    ).toBe("H2-1");
  });

  it("둘 다 없으면 H2-2 다", () => {
    expect(getHomeType({ ...guest, isLoggedIn: true })).toBe("H2-2");
  });
});

describe("useTrackHomeView", () => {
  beforeEach(() => {
    trackEvent.mockReset();
  });

  it("준비되기 전에는 보내지 않고, 준비되면 한 번만 보낸다", () => {
    const { rerender } = renderHook(
      ({ isReady, count }) =>
        useTrackHomeView(isReady, {
          isLoggedIn: true,
          challengeRaceCount: count,
          bookmarkedChallengeCount: 0,
        }),
      { initialProps: { isReady: false, count: 0 } },
    );
    expect(trackEvent).not.toHaveBeenCalled();

    rerender({ isReady: true, count: 1 });
    rerender({ isReady: true, count: 0 });

    expect(trackEvent).toHaveBeenCalledTimes(1);
    expect(trackEvent).toHaveBeenCalledWith("home_view", { type: "H2" });
  });
});
