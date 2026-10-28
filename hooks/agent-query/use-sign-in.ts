import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import { LoginRequest } from "@/core/auth/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { AuthAgent } from "@/lib/agent/wrapper/auth/auth-agent";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

export function useSignIn(redirect: string | null) {
  const t = useTranslations("Validation");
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

  return useFormik<LoginRequest>({
    initialValues: { email: "", password: "" },
    validationSchema: signInSchema,
    onSubmit: async values => {
      try {
        const response = await AuthAgent.login(values);

        if (response.data) {
          await signIn(response.data);
          router.replace(getSafeRedirect(redirect));
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });
}
