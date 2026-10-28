"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PASSWORD_MIN_LENGTH } from "@/core/auth/types";
import { useSignUp } from "@/hooks/agent-query/use-sign-up";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

type AgreementField = "agreeTerms" | "agreePrivacy";

const AGREEMENTS: AgreementField[] = ["agreeTerms", "agreePrivacy"];

const SignUpPage = () => {
  const t = useTranslations("SignUp");
  const formik = useSignUp(useSearchParams().get("redirect"));

  return (
    <>
      <NavBar title={t("title")} />
      <form
        id="signup-form"
        onSubmit={formik.handleSubmit}
        className="grid flex-1 content-start gap-4 px-5 pb-5 pt-2"
      >
        <Input
          id="email"
          label={t("email")}
          type="email"
          autoComplete="email"
          placeholder="runner@example.com"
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
          id="name"
          label={t("name")}
          autoComplete="nickname"
          placeholder={t("namePlaceholder")}
          value={formik.values.name}
          onChange={e => changeFormikField(formik, "name", e.target.value)}
          error={getFormikFieldError(formik, "name")}
        />
        <div className="rounded-12 bg-gray-25 px-3.5 py-1">
          {AGREEMENTS.map(field => (
            <label key={field} className="flex items-center gap-2.5 py-2.5">
              <input
                type="checkbox"
                checked={formik.values[field]}
                onChange={e =>
                  changeFormikField(formik, field, e.target.checked)
                }
                className="size-[22px] accent-gray-950"
              />
              <span className="text-body-regular-14">{t(field)}</span>
            </label>
          ))}
        </div>
      </form>
      <BottomActionBar>
        <Button
          type="submit"
          form="signup-form"
          variant="ink"
          size="lg"
          disabled={!formik.isValid || !formik.dirty || formik.isSubmitting}
        >
          {t("submit")}
        </Button>
      </BottomActionBar>
    </>
  );
};

export default SignUpPage;
