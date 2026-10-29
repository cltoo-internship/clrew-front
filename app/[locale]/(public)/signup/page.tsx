"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { NavBar } from "@/components/layout/nav-bar";
import { SignupProgress } from "@/components/member/signup-progress";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PASSWORD_MIN_LENGTH } from "@/core/auth/types";
import { useSignUp } from "@/hooks/agent-query/use-sign-up";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

const AGREEMENTS = ["agreeTerms", "marketingAgreed"] as const;

const SignUpPage = () => {
  const t = useTranslations("SignUp");
  const { formik, changeName, checkName } = useSignUp(
    useSearchParams().get("redirect"),
  );

  return (
    <>
      <NavBar title={t("title")} />
      <form
        onSubmit={formik.handleSubmit}
        className="grid flex-1 content-start gap-4 px-5 pb-8"
      >
        <SignupProgress step={1} />
        <h2 className="text-title-bold-22">{t("headline")}</h2>
        <Input
          id="email"
          label={t("email")}
          type="email"
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          value={formik.values.email}
          onChange={e => changeFormikField(formik, "email", e.target.value)}
          error={getFormikFieldError(formik, "email")}
        />
        <Input
          id="password"
          label={t("password")}
          type="password"
          autoComplete="new-password"
          placeholder={t("passwordPlaceholder", { min: PASSWORD_MIN_LENGTH })}
          value={formik.values.password}
          onChange={e => changeFormikField(formik, "password", e.target.value)}
          error={getFormikFieldError(formik, "password")}
        />
        <Input
          id="passwordConfirm"
          label={t("passwordConfirm")}
          type="password"
          autoComplete="new-password"
          placeholder={t("passwordConfirmPlaceholder")}
          value={formik.values.passwordConfirm}
          onChange={e =>
            changeFormikField(formik, "passwordConfirm", e.target.value)
          }
          error={getFormikFieldError(formik, "passwordConfirm")}
        />
        <Input
          id="name"
          label={t("name")}
          autoComplete="nickname"
          placeholder={t("namePlaceholder")}
          value={formik.values.name}
          onChange={e => changeName(e.target.value)}
          error={
            getFormikFieldError(formik, "name") ??
            getFormikFieldError(formik, "nameChecked")
          }
          rightExternalElement={
            <Button
              type="button"
              variant="line"
              fontSize="14_bold"
              disabled={!formik.values.name.trim() || formik.values.nameChecked}
              onClick={checkName}
              className="h-12 rounded-12 px-4 py-0"
            >
              {t(formik.values.nameChecked ? "nameChecked" : "checkName")}
            </Button>
          }
        />

        <div className="border-t border-gray-100 pt-2">
          {AGREEMENTS.map(field => (
            <label key={field} className="flex items-center gap-2.5 py-2">
              <Checkbox
                checked={formik.values[field]}
                onChange={e =>
                  changeFormikField(formik, field, e.target.checked)
                }
              />
              <span className="text-body-regular-14">{t(field)}</span>
            </label>
          ))}
        </div>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          disabled={!formik.isValid || !formik.dirty || formik.isSubmitting}
        >
          {t("next")}
        </Button>
      </form>
    </>
  );
};

export default SignUpPage;
