"use client";

import { useState } from "react";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { TermsSheet } from "@/components/member/terms-sheet";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PASSWORD_MIN_LENGTH } from "@/core/auth/types";
import { useSignUp } from "@/hooks/agent-query/use-sign-up";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

const AGREEMENTS = ["agreeTerms", "marketingAgreed"] as const;
// 가입 버튼이 form 밖 하단 바에 있어 form 속성으로 연결한다
const SIGN_UP_FORM_ID = "signup-form";

const SignUpPage = () => {
  const t = useTranslations("SignUp");
  const { formik, changeName, checkName } = useSignUp(
    useSearchParams().get("redirect"),
  );
  const [isTermsOpen, setIsTermsOpen] = useState(false);

  return (
    <>
      <NavBar title={t("title")} />
      <form
        id={SIGN_UP_FORM_ID}
        onSubmit={formik.handleSubmit}
        className="grid flex-1 content-start gap-4 px-5 pb-8"
      >
        <h2 className="pt-2 text-title-bold-22">{t("headline")}</h2>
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
              className="h-[50px] rounded-8 px-4 py-0"
            >
              {t(formik.values.nameChecked ? "nameChecked" : "checkName")}
            </Button>
          }
        />

        <div className="border-t border-gray-100 pt-2">
          {AGREEMENTS.map(field => (
            <div key={field} className="flex items-center gap-2.5 py-2">
              <label className="flex flex-1 items-center gap-2.5">
                <Checkbox
                  checked={formik.values[field]}
                  onChange={e =>
                    changeFormikField(formik, field, e.target.checked)
                  }
                />
                <span className="text-body-regular-14">{t(field)}</span>
              </label>
              {/* label 밖에 둬서 누를 때 체크가 토글되지 않게 한다 */}
              {field === "agreeTerms" && (
                <button
                  type="button"
                  onClick={() => setIsTermsOpen(true)}
                  className="shrink-0 text-body-medium-12 text-gray-500 underline"
                >
                  {t("viewTerms")}
                </button>
              )}
            </div>
          ))}
        </div>
      </form>

      <BottomActionBar className="border-t-0">
        <Button
          type="submit"
          form={SIGN_UP_FORM_ID}
          variant="ink"
          size="cta"
          disabled={!formik.isValid || !formik.dirty || formik.isSubmitting}
        >
          {t("submit")}
        </Button>
      </BottomActionBar>

      <TermsSheet
        open={isTermsOpen}
        onOpenChange={setIsTermsOpen}
        onAgree={() => changeFormikField(formik, "agreeTerms", true)}
      />
    </>
  );
};

export default SignUpPage;
