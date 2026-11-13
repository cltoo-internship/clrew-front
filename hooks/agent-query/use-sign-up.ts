import { useEffect, useMemo } from "react";

import { useFormik } from "formik";
import { StatusCodes } from "http-status-codes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import * as yup from "yup";

import {
  MEMBER_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SignUpFormValues,
} from "@/core/auth/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { AuthAgent } from "@/lib/agent/wrapper/auth/auth-agent";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { trackEvent } from "@/util/analytics-util";
import { handleApiErrorToast } from "@/util/error-utils";
import { changeFormikField } from "@/util/formik-util";
import {
  peekPendingAnalyticsContext,
  takePendingAnalyticsContext,
} from "@/util/sessionstorage/analytics-sessionstorage";

// 가입하면 같은 계정으로 바로 로그인하고 맞춤 대회 찾기(S3)로 보낸다
export function useSignUp(redirect: string | null) {
  const t = useTranslations("Validation");
  const tSignUp = useTranslations("SignUp");
  const router = useRouter();
  const { signIn } = useMyProfile();

  useEffect(() => {
    trackEvent("signup_start", {
      entry: peekPendingAnalyticsContext("signupEntry") ?? "S1",
    });
  }, []);

  const signUpSchema = useMemo(() => {
    const passwordLength = t("passwordLength", {
      min: PASSWORD_MIN_LENGTH,
      max: PASSWORD_MAX_LENGTH,
    });
    return yup.object({
      email: yup
        .string()
        .trim()
        .required(t("emailRequired"))
        .email(t("emailInvalid")),
      password: yup
        .string()
        .required(t("passwordRequired"))
        .min(PASSWORD_MIN_LENGTH, passwordLength)
        .max(PASSWORD_MAX_LENGTH, passwordLength)
        .matches(/^(?=.*[A-Za-z])(?=.*\d)/, t("passwordCombination")),
      passwordConfirm: yup
        .string()
        .required(t("passwordConfirmRequired"))
        .oneOf([yup.ref("password")], t("passwordMismatch")),
      name: yup
        .string()
        .trim()
        .required(t("nameRequired"))
        .max(MEMBER_NAME_MAX_LENGTH, t("nameTooLong")),
      nameChecked: yup.boolean().oneOf([true], t("nameCheckRequired")),
      agreeTerms: yup.boolean().oneOf([true], t("agreeTermsRequired")),
    });
  }, [t]);

  // 이메일·닉네임 중복은 409 로 온다. 서버 문구 대신 고정 문구로 알린다
  const signupStatusMessages = {
    [StatusCodes.CONFLICT]: tSignUp("signupConflict"),
  };

  const formik = useFormik<SignUpFormValues>({
    initialValues: {
      email: "",
      password: "",
      passwordConfirm: "",
      name: "",
      nameChecked: false,
      agreeTerms: false,
      marketingAgreed: false,
    },
    validationSchema: signUpSchema,
    onSubmit: async ({ email, password, name, marketingAgreed }) => {
      try {
        const signupResponse = await AuthAgent.signup({
          email,
          password,
          name,
          marketingAgreed,
        });

        if (signupResponse.error) {
          handleApiErrorToast(signupResponse.error, signupStatusMessages);
          return;
        }

        trackEvent("sign_up", { method: "email" });
        trackEvent("signup_complete", {
          entry: takePendingAnalyticsContext("signupEntry") ?? "S1",
        });

        const loginResponse = await AuthAgent.login({ email, password });

        if (loginResponse.data) {
          await signIn(loginResponse.data);
          router.replace(
            redirect
              ? `/onboarding?redirect=${encodeURIComponent(redirect)}`
              : "/onboarding",
          );
        }

        if (loginResponse.error) {
          handleApiErrorToast(loginResponse.error);
        }
      } catch (error) {
        handleApiErrorToast(error, signupStatusMessages);
      }
    },
  });

  const changeName = (name: string) => {
    changeFormikField(formik, "name", name);
    changeFormikField(formik, "nameChecked", false);
  };

  const checkName = async () => {
    const name = formik.values.name.trim();
    if (!name) return;

    try {
      const response = await MemberAgent.checkNameAvailability(name);

      if (response.data) {
        changeFormikField(formik, "nameChecked", response.data.available);
        toast(t(response.data.available ? "nameAvailable" : "nameTaken"));
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  return { formik, changeName, checkName };
}
