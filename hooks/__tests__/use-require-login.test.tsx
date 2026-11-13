import { act, renderHook } from "@testing-library/react";
import { RecoilRoot, useRecoilValue } from "recoil";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useRequireLogin } from "@/hooks/use-require-login";
import { loginSheetState } from "@/recoil/login-sheet";

const { profile, trackEvent } = vi.hoisted(() => ({
  profile: { isLoggedIn: false },
  trackEvent: vi.fn(),
}));

vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));
vi.mock("@/util/analytics-util", () => ({ trackEvent }));

const render = () =>
  renderHook(
    () => ({
      requireLogin: useRequireLogin("로그인이 필요해요"),
      sheet: useRecoilValue(loginSheetState),
    }),
    { wrapper: RecoilRoot },
  );

describe("useRequireLogin", () => {
  beforeEach(() => {
    trackEvent.mockClear();
    profile.isLoggedIn = false;
  });

  it("로그인돼 있으면 바로 실행하고 로그인 안내를 띄우지 않는다", () => {
    profile.isLoggedIn = true;
    const action = vi.fn();
    const { result } = render();

    act(() => result.current.requireLogin(action, "cheer"));

    expect(action).toHaveBeenCalled();
    expect(result.current.sheet.open).toBe(false);
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("비로그인이면 로그인 안내를 띄우고 계기를 남긴다", () => {
    const action = vi.fn();
    const { result } = render();

    act(() => result.current.requireLogin(action, "cheer"));

    expect(action).not.toHaveBeenCalled();
    expect(result.current.sheet).toEqual({
      open: true,
      reason: "로그인이 필요해요",
      trigger: "cheer",
    });
    expect(trackEvent).toHaveBeenCalledWith("login_prompt_shown", {
      trigger: "cheer",
    });
  });
});
