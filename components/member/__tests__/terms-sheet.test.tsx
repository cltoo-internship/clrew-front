import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TermsSheet } from "@/components/member/terms-sheet";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

const onOpenChange = vi.fn<(open: boolean) => void>();
const onAgree = vi.fn<() => void>();

const renderSheet = () =>
  render(<TermsSheet open onOpenChange={onOpenChange} onAgree={onAgree} />);

afterEach(() => {
  cleanup();
  onOpenChange.mockClear();
  onAgree.mockClear();
});

describe("TermsSheet", () => {
  it("동의하기를 누르면 onAgree 후 닫힌다", () => {
    renderSheet();

    fireEvent.click(screen.getByRole("button", { name: "agree" }));

    expect(onAgree).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onAgree.mock.invocationCallOrder[0]).toBeLessThan(
      onOpenChange.mock.invocationCallOrder[0],
    );
  });

  it("✕ 로 닫으면 onAgree 를 부르지 않는다", () => {
    renderSheet();

    fireEvent.click(screen.getByRole("button", { name: "close" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onAgree).not.toHaveBeenCalled();
  });

  it("이용약관 탭은 조항을 모두 보여 준다", () => {
    renderSheet();

    fireEvent.click(screen.getByRole("tab", { name: "tabs.service" }));

    const articles = screen.getAllByText(/^service\.articles\..+\.title$/);
    expect(articles).toHaveLength(17);
    expect(screen.queryByText("service.articles.law.body")).not.toBeNull();
  });

  it("탭을 바꾸면 해당 원문이 보인다", () => {
    renderSheet();

    expect(
      screen
        .getByRole("tab", { name: "tabs.privacy" })
        .getAttribute("aria-selected"),
    ).toBe("true");
    expect(screen.queryByText("privacy.title")).not.toBeNull();
    expect(screen.queryByText("service.title")).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: "tabs.service" }));

    expect(
      screen
        .getByRole("tab", { name: "tabs.service" })
        .getAttribute("aria-selected"),
    ).toBe("true");
    expect(screen.queryByText("service.title")).not.toBeNull();
    expect(screen.queryByText("service.effective")).not.toBeNull();
    expect(screen.queryByText("privacy.title")).toBeNull();
  });
});
