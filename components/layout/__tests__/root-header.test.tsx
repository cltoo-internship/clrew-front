import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RootHeader } from "@/components/layout/root-header";

const { profile } = vi.hoisted(() => {
  const profile: { myProfile: { name: string } | null; isLoaded: boolean } = {
    myProfile: null,
    isLoaded: true,
  };
  return { profile };
});

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => profile,
}));

afterEach(() => {
  cleanup();
  profile.myProfile = null;
  profile.isLoaded = true;
});

describe("RootHeader", () => {
  it("비로그인이면 검색 링크와 로그인 버튼을 함께 그린다", () => {
    render(<RootHeader />);

    expect(
      screen.getByRole("link", { name: "search" }).getAttribute("href"),
    ).toBe("/races/search");
    expect(
      screen.getByRole("link", { name: "login" }).getAttribute("href"),
    ).toBe("/signin");
  });

  it("로그인이면 프로필 아이콘이 닉네임 첫 글자로 마이(M1)에 바로 연결된다", () => {
    profile.myProfile = { name: "하늘" };
    render(<RootHeader />);

    expect(
      screen.getByRole("link", { name: "search" }).getAttribute("href"),
    ).toBe("/races/search");
    const myLink = screen.getByRole("link", { name: "my" });
    expect(myLink.getAttribute("href")).toBe("/my");
    expect(myLink.textContent).toBe("하");
    expect(screen.queryByRole("button", { name: "myMenu" })).toBeNull();
    expect(screen.queryByRole("link", { name: "login" })).toBeNull();
  });

  it("프로필을 불러오기 전에도 검색 링크는 그린다", () => {
    profile.isLoaded = false;
    render(<RootHeader />);

    expect(screen.queryByRole("link", { name: "search" })).not.toBeNull();
    expect(screen.queryByRole("link", { name: "login" })).toBeNull();
  });
});
