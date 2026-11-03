import { useMemo } from "react";

import { useFormik } from "formik";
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
import { handleApiErrorToast } from "@/util/error-utils";
import { changeFormikField } from "@/util/formik-util";

// 가입하면 같은 계정으로 바로 로그인하고 온보딩으로 보낸다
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
      agreeServiceTerms: yup.boolean().oneOf([true], t("agreeTermsRequired")),
      agreePrivacyPolicy: yup.boolean().oneOf([true], t("agreeTermsRequired")),
    });
  }, [t]);

  const formik = useFormik<SignUpFormValues>({
    initialValues: {
      email: "",
      password: "",
      passwordConfirm: "",
      name: "",
      nameChecked: false,
      agreeServiceTerms: false,
      agreePrivacyPolicy: false,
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
          handleApiErrorToast(signupResponse.error);
          return;
        }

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
        handleApiErrorToast(error);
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
