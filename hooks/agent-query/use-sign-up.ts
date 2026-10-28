import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  MEMBER_NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SignupRequest,
} from "@/core/auth/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { AuthAgent } from "@/lib/agent/wrapper/auth/auth-agent";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

interface SignUpFormValues extends SignupRequest {
  agreeTerms: boolean;
  agreePrivacy: boolean;
}

// 가입하면 같은 계정으로 바로 로그인한다
export function useSignUp(redirect: string | null) {
  const t = useTranslations("Validation");
  const router = useRouter();
  const { signIn } = useMyProfile();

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
        .max(PASSWORD_MAX_LENGTH, passwordLength),
      name: yup
        .string()
        .trim()
        .required(t("nameRequired"))
        .max(MEMBER_NAME_MAX_LENGTH, t("nameTooLong")),
      agreeTerms: yup.boolean().oneOf([true], t("agreeTermsRequired")),
      agreePrivacy: yup.boolean().oneOf([true], t("agreePrivacyRequired")),
    });
  }, [t]);

  return useFormik<SignUpFormValues>({
    initialValues: {
      email: "",
      password: "",
      name: "",
      agreeTerms: false,
      agreePrivacy: false,
    },
    validationSchema: signUpSchema,
    onSubmit: async ({ email, password, name }) => {
      try {
        const signupResponse = await AuthAgent.signup({
          email,
          password,
          name,
        });

        if (signupResponse.error) {
          handleApiErrorToast(signupResponse.error);
          return;
        }

        const loginResponse = await AuthAgent.login({ email, password });

        if (loginResponse.data) {
          await signIn(loginResponse.data);
          router.replace(getSafeRedirect(redirect));
        }

        if (loginResponse.error) {
          handleApiErrorToast(loginResponse.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });
}
