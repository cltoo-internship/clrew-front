import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { parseTabBarItem, TabBar } from "@/components/layout/tab-bar";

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

afterEach(cleanup);

describe("parseTabBarItem", () => {
  it("이벤트 상세 from 쿼리를 하단 탭으로 바꾼다", () => {
    expect(parseTabBarItem("community")).toBe("community");
    expect(parseTabBarItem("my")).toBe("my");
    expect(parseTabBarItem("home")).toBe("home");
  });

  it("없거나 모르는 값이면 홈이다", () => {
    expect(parseTabBarItem(null)).toBe("home");
    expect(parseTabBarItem("")).toBe("home");
    expect(parseTabBarItem("admin")).toBe("home");
  });
});

describe("TabBar", () => {
  it("active 탭만 현재 페이지로 표시한다", () => {
    render(<TabBar active="my" />);

    expect(
      screen.getByRole("link", { name: "my" }).getAttribute("aria-current"),
    ).toBe("page");
    expect(
      screen.getByRole("link", { name: "home" }).getAttribute("aria-current"),
    ).toBeNull();
  });
});
