import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useSignIn } from "@/hooks/agent-query/use-sign-in";

const { login, signIn, replace, handleApiErrorToast } = vi.hoisted(() => ({
  login: vi.fn(),
  signIn: vi.fn(),
  replace: vi.fn(),
  handleApiErrorToast: vi.fn(),
}));

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("@/hooks/agent-query/use-my-profile", () => ({
  useMyProfile: () => ({ signIn }),
}));
vi.mock("@/lib/agent/wrapper/auth/auth-agent", () => ({
  AuthAgent: { login },
}));
vi.mock("@/util/error-utils", () => ({ handleApiErrorToast }));

const submit = async () => {
  const view = renderHook(() => useSignIn(null));
  await act(async () => {
    await view.result.current.setValues({
      email: "runner@clrew.com",
      password: "password1",
    });
  });
  await act(async () => {
    await view.result.current.submitForm();
  });
  return view;
};

describe("useSignIn", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("로그인 실패(400)는 서버 문구 대신 로그인 실패 고정 문구로 알린다", async () => {
    const error = { status: 400, errorMessage: "서버 문구" };
    login.mockRejectedValue(error);

    await submit();

    expect(handleApiErrorToast).toHaveBeenCalledWith(error, {
      400: "loginFailed",
    });
    expect(signIn).not.toHaveBeenCalled();
  });
});
