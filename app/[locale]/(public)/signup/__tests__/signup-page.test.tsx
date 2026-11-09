import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SignUpPage from "@/app/[locale]/(public)/signup/page";

const { handleSubmit } = vi.hoisted(() => ({
  handleSubmit: vi.fn((event?: { preventDefault?: () => void }) =>
    event?.preventDefault?.(),
  ),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/components/layout/nav-bar", () => ({
  NavBar: ({ title }: { title?: string }) => <h1>{title}</h1>,
}));
vi.mock("@/hooks/agent-query/use-sign-up", () => ({
  useSignUp: () => ({
    formik: {
      values: {
        email: "runner@example.com",
        password: "password1",
        passwordConfirm: "password1",
        name: "러너",
        nameChecked: true,
        agreeTerms: true,
        marketingAgreed: false,
      },
      touched: {},
      errors: {},
      isValid: true,
      dirty: true,
      isSubmitting: false,
      handleSubmit,
      setFieldTouched: vi.fn(),
      setFieldValue: vi.fn(),
    },
    changeName: vi.fn(),
    checkName: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  handleSubmit.mockClear();
});

describe("SignUpPage", () => {
  it("가입 버튼은 form 밖 하단 바에 있어도 누르면 form 을 제출한다", () => {
    const { container } = render(<SignUpPage />);
    const form = container.querySelector("form");
    const submit = screen.getByRole("button", { name: "submit" });

    expect(form).not.toBeNull();
    expect(form?.contains(submit)).toBe(false);

    fireEvent.click(submit);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });
});
