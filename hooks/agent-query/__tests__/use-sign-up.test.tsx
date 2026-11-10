import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useSignUp } from "@/hooks/agent-query/use-sign-up";

const { signup, login, signIn, replace, handleApiErrorToast } = vi.hoisted(
  () => ({
    signup: vi.fn(),
    login: vi.fn(),
    signIn: vi.fn(),
    replace: vi.fn(),
    handleApiErrorToast: vi.fn(),
  }),
);

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("sonner", () => ({ toast: vi.fn() }));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({ signIn }),
}));
vi.mock("@/lib/agent/wrapper/auth/auth-agent", () => ({
  AuthAgent: { signup, login },
}));
vi.mock("@/lib/agent/wrapper/member/member-agent", () => ({
  MemberAgent: { checkNameAvailability: vi.fn() },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const submit = async () => {
  const view = renderHook(() => useSignUp(null));
  await act(async () => {
    await view.result.current.formik.setValues({
      email: "runner@clrew.com",
      password: "password1",
      passwordConfirm: "password1",
      name: "러너",
      nameChecked: true,
      agreeTerms: true,
      marketingAgreed: false,
    });
  });
  await act(async () => {
    await view.result.current.formik.submitForm();
  });
  return view;
};

describe("useSignUp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("가입 중복(409)은 서버 문구 대신 중복 고정 문구로 알린다", async () => {
    const error = { status: 409, errorMessage: "서버 문구" };
    signup.mockRejectedValue(error);

    await submit();

    expect(handleApiErrorToast).toHaveBeenCalledWith(error, {
      409: "signupConflict",
    });
    expect(login).not.toHaveBeenCalled();
  });
});
