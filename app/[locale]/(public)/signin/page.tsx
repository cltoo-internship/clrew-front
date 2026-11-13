"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignIn } from "@/hooks/agent-query/use-sign-in";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";
import { getAuthPath } from "@/util/redirect-util";
import {
  peekPendingAnalyticsContext,
  savePendingAnalyticsContext,
} from "@/util/sessionstorage/analytics-sessionstorage";

// 로그인 버튼이 form 밖 하단 바에 있어 form 속성으로 연결한다
const SIGN_IN_FORM_ID = "signin-form";

const SignInPage = () => {
  const t = useTranslations("SignIn");
  const redirect = useSearchParams().get("redirect");
  const formik = useSignIn(redirect);
  return (
    <>
      <NavBar title={t("title")} />
      <main className="flex-1 px-5 pt-3">
        <Wordmark height={40} />
        <h2 className="mb-2 mt-4 text-title-bold-22">
          {t.rich("headline", { br: () => <br /> })}
        </h2>
        <p className="text-body-regular-14 text-gray-500">{t("description")}</p>

        <form
          id={SIGN_IN_FORM_ID}
          onSubmit={formik.handleSubmit}
          className="mt-6 grid gap-4"
        >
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
            autoComplete="current-password"
            placeholder={t("password")}
            value={formik.values.password}
            onChange={e =>
              changeFormikField(formik, "password", e.target.value)
            }
            error={getFormikFieldError(formik, "password")}
          />
        </form>

        <Link
          href={getAuthPath("/signup", redirect)}
          onClick={() => {
            if (!peekPendingAnalyticsContext("signupEntry")) {
              savePendingAnalyticsContext("signupEntry", "S1");
            }
          }}
          className="mt-4 block text-center text-label-semibold-12 text-gray-700"
        >
          {t("signup")}
        </Link>
      </main>

      <BottomActionBar className="border-t-0">
        <Button
          type="submit"
          form={SIGN_IN_FORM_ID}
          variant="ink"
          size="cta"
          disabled={
            !formik.values.email.trim() ||
            !formik.values.password ||
            formik.isSubmitting
          }
        >
          {t("submit")}
        </Button>
      </BottomActionBar>
    </>
  );
};

export default SignInPage;
