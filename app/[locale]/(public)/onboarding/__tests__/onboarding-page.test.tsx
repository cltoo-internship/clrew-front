import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import OnboardingPage from "@/app/[locale]/(public)/onboarding/page";

const { handleSubmit } = vi.hoisted(() => ({
  handleSubmit: vi.fn(
    (event?: { preventDefault?: () => void }) => event?.preventDefault?.(),
  ),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/layout/nav-bar", () => ({
  NavBar: ({ right }: { right?: React.ReactNode }) => <header>{right}</header>,
}));
vi.mock("@/hooks/agent-query/use-save-onboarding", () => ({
  useSaveOnboarding: () => ({
    formik: {
      values: { interestKeywords: ["DISTANCE_10K"], runningPace: "UNKNOWN" },
      touched: {},
      errors: {},
      isSubmitting: false,
      handleSubmit,
      setFieldTouched: vi.fn(),
      setFieldValue: vi.fn(),
    },
    leaveOnboardingWithoutSaving: vi.fn(),
    completeKeywordStep: vi.fn(),
    saveOnboardingWithoutRunningPace: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  handleSubmit.mockClear();
});

describe("OnboardingPage", () => {
  it("1단계 다음 버튼은 form 밖 하단 바에 있고 누르면 2단계로 넘어간다", () => {
    const { container } = render(<OnboardingPage />);
    const next = screen.getByRole("button", { name: "next" });

    expect(container.querySelector("form")?.contains(next)).toBe(false);

    fireEvent.click(next);

    expect(screen.queryByText("paceTitle")).not.toBeNull();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("다음 버튼과 제출 버튼은 서로 다른 버튼이라 다음을 눌러도 제출되지 않는다", () => {
    render(<OnboardingPage />);
    const next = screen.getByRole("button", { name: "next" });

    fireEvent.click(next);

    // 같은 DOM 버튼을 재사용하면 실제 브라우저에서는 클릭 기본 동작 시점에 이미 submit 이라 form 이 제출된다
    expect(screen.getByRole("button", { name: "submit" })).not.toBe(next);
  });

  it("2단계 제출 버튼은 form 밖 하단 바에 있어도 누르면 form 을 제출한다", () => {
    const { container } = render(<OnboardingPage />);
    fireEvent.click(screen.getByRole("button", { name: "next" }));
    const submit = screen.getByRole("button", { name: "submit" });

    expect(container.querySelector("form")?.contains(submit)).toBe(false);

    fireEvent.click(submit);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });
});
