import { useMemo } from "react";

import { useFormik } from "formik";
import { StatusCodes } from "http-status-codes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import { LoginRequest } from "@/core/auth/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { AuthAgent } from "@/lib/agent/wrapper/auth/auth-agent";
import { trackEvent } from "@/util/analytics-util";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

export function useSignIn(redirect: string | null) {
  const t = useTranslations("Validation");
  const tSignIn = useTranslations("SignIn");
  const router = useRouter();
  const { signIn } = useMyProfile();

  const signInSchema = useMemo(
    () =>
      yup.object({
        email: yup.string().trim().required(t("emailRequired")),
        password: yup.string().required(t("passwordRequired")),
      }),
    [t],
  );

  // 이메일·비밀번호 불일치는 400 으로 온다. 서버 문구 대신 고정 문구로 알린다
  const statusMessages = {
    [StatusCodes.BAD_REQUEST]: tSignIn("loginFailed"),
  };

  return useFormik<LoginRequest>({
    initialValues: { email: "", password: "" },
    validationSchema: signInSchema,
    onSubmit: async values => {
      try {
        const response = await AuthAgent.login(values);

        if (response.data) {
          trackEvent("login", { method: "email" });
          await signIn(response.data);
          router.replace(getSafeRedirect(redirect));
        }

        if (response.error) {
          handleApiErrorToast(response.error, statusMessages);
        }
      } catch (error) {
        handleApiErrorToast(error, statusMessages);
      }
    },
  });
}
