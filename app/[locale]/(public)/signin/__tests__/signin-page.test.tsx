import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import SignInPage from "@/app/[locale]/(public)/signin/page";

const { handleSubmit } = vi.hoisted(() => ({
  handleSubmit: vi.fn((event?: { preventDefault?: () => void }) =>
    event?.preventDefault?.(),
  ),
}));

vi.mock("next-intl", () => ({
  useTranslations: () =>
    Object.assign((key: string) => key, { rich: (key: string) => key }),
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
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
vi.mock("@/components/layout/nav-bar", () => ({
  NavBar: ({ title }: { title?: string }) => <h1>{title}</h1>,
}));
vi.mock("@/hooks/agent-query/use-sign-in", () => ({
  useSignIn: () => ({
    values: { email: "runner@example.com", password: "password" },
    touched: {},
    errors: {},
    isSubmitting: false,
    handleSubmit,
    setFieldTouched: vi.fn(),
    setFieldValue: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  handleSubmit.mockClear();
});

describe("SignInPage", () => {
  it("로그인 버튼은 form 밖 하단 바에 있어도 누르면 form 을 제출한다", () => {
    const { container } = render(<SignInPage />);
    const form = container.querySelector("form");
    const submit = screen.getByRole("button", { name: "submit" });

    expect(form).not.toBeNull();
    expect(form?.contains(submit)).toBe(false);

    fireEvent.click(submit);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it("회원가입 링크는 비밀번호 칸과 로그인 버튼 사이에 있다", () => {
    render(<SignInPage />);
    const password = screen.getByLabelText("password");
    const signup = screen.getByRole("link", { name: "signup" });
    const submit = screen.getByRole("button", { name: "submit" });

    expect(
      password.compareDocumentPosition(signup) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      signup.compareDocumentPosition(submit) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});
