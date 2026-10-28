"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { NavBar } from "@/components/layout/nav-bar";
import { Wordmark } from "@/components/layout/wordmark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSignIn } from "@/hooks/agent-query/use-sign-in";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";
import { getAuthPath } from "@/util/redirect-util";

const SignInPage = () => {
  const t = useTranslations("SignIn");
  const redirect = useSearchParams().get("redirect");
  const formik = useSignIn(redirect);
  return (
    <>
      <NavBar left="close" />
      <main className="flex-1 px-5 pt-2">
        <Wordmark />
        <h2 className="mb-1 mt-4 text-title-bold-22">{t("title")}</h2>
        <p className="text-body-regular-14 text-gray-500">{t("description")}</p>

        <form onSubmit={formik.handleSubmit} className="mt-6 grid gap-4">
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
            autoComplete="current-password"
            placeholder={t("password")}
            value={formik.values.password}
            onChange={e =>
              changeFormikField(formik, "password", e.target.value)
            }
            error={getFormikFieldError(formik, "password")}
          />
          <Button
            type="submit"
            variant="ink"
            size="lg"
            disabled={formik.isSubmitting}
          >
            {t("title")}
          </Button>
        </form>

        <p className="mt-4 text-center text-body-regular-14 text-gray-500">
          {t("noAccount")}{" "}
          <Link
            href={getAuthPath("/signup", redirect)}
            className="font-semibold text-gray-950 underline underline-offset-2"
          >
            {t("signup")}
          </Link>
        </p>
      </main>
    </>
  );
};

export default SignInPage;
