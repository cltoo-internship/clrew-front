import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MemberRole } from "@/core/member/enums";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";

const replace = vi.fn();
const profileState = vi.hoisted(() => ({
  isLoaded: true,
  role: null as string | null,
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({
    isLoaded: profileState.isLoaded,
    isLoggedIn: profileState.role !== null,
    myProfile: profileState.role === null ? null : { role: profileState.role },
  }),
}));

const render = (role?: MemberRole) =>
  renderHook(() => useRequireLoginPage(role)).result.current;

describe("useRequireLoginPage", () => {
  beforeEach(() => {
    replace.mockClear();
    profileState.isLoaded = true;
    profileState.role = null;
  });

  it("프로필 확인 전에는 이동하지 않고 기다린다", () => {
    profileState.isLoaded = false;

    expect(render("ADMIN").isReady).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  it("비로그인이면 돌아올 주소를 담아 로그인 화면으로 보낸다", () => {
    expect(render().isReady).toBe(false);
    expect(replace).toHaveBeenCalledWith("/signin?redirect=%2Fdashboard");
  });

  it("role 이 없으면 로그인만 확인한다", () => {
    profileState.role = "USER";

    expect(render().isReady).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });

  it("권한이 없는 로그인 회원은 홈으로 보낸다", () => {
    profileState.role = "USER";

    expect(render("ADMIN").isReady).toBe(false);
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("권한이 맞으면 그대로 둔다", () => {
    profileState.role = "ADMIN";

    expect(render("ADMIN").isReady).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });
});
