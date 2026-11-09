import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SignUpPage from "@/app/[locale]/(public)/signup/page";

const { handleSubmit, setFieldTouched, setFieldValue } = vi.hoisted(() => ({
  handleSubmit: vi.fn((event?: { preventDefault?: () => void }) =>
    event?.preventDefault?.(),
  ),
  setFieldTouched: vi.fn(),
  setFieldValue: vi.fn(),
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
        agreeTerms: false,
        marketingAgreed: false,
      },
      touched: {},
      errors: {},
      isValid: true,
      dirty: true,
      isSubmitting: false,
      handleSubmit,
      setFieldTouched,
      setFieldValue,
    },
    changeName: vi.fn(),
    checkName: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  handleSubmit.mockClear();
  setFieldTouched.mockClear();
  setFieldValue.mockClear();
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

  it("보기를 누르면 약관 시트가 열리고 [필수] 체크는 바뀌지 않는다", () => {
    render(<SignUpPage />);

    fireEvent.click(screen.getByRole("button", { name: "viewTerms" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(setFieldValue).not.toHaveBeenCalled();
  });

  it("약관 시트에서 동의하기를 누르면 [필수] 약관을 touched 후 체크한다", () => {
    render(<SignUpPage />);

    fireEvent.click(screen.getByRole("button", { name: "viewTerms" }));
    fireEvent.click(screen.getByRole("button", { name: "agree" }));

    expect(setFieldTouched).toHaveBeenCalledWith("agreeTerms", true, false);
    expect(setFieldValue).toHaveBeenCalledWith("agreeTerms", true, undefined);
    expect(setFieldTouched.mock.invocationCallOrder[0]).toBeLessThan(
      setFieldValue.mock.invocationCallOrder[0],
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
