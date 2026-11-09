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
  useMyProfile: () => ({ ...profile, signOut: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  profile.myProfile = null;
  profile.isLoaded = true;
});

describe("RootHeader", () => {
  it("비로그인이면 검색 링크와 로그인 버튼을 함께 그린다", () => {
    render(<RootHeader />);

    expect(screen.getByRole("link", { name: "search" })).toHaveAttribute(
      "href",
      "/races/search",
    );
    expect(screen.getByRole("link", { name: "login" })).toHaveAttribute(
      "href",
      "/signin",
    );
  });

  it("로그인이면 검색 링크와 내 메뉴를 함께 그린다", () => {
    profile.myProfile = { name: "러너" };
    render(<RootHeader />);

    expect(screen.getByRole("link", { name: "search" })).toHaveAttribute(
      "href",
      "/races/search",
    );
    expect(screen.getByRole("button", { name: "myMenu" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "login" })).toBeNull();
  });

  it("프로필을 불러오기 전에도 검색 링크는 그린다", () => {
    profile.isLoaded = false;
    render(<RootHeader />);

    expect(screen.getByRole("link", { name: "search" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "login" })).toBeNull();
  });
});
