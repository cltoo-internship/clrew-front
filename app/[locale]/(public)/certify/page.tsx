"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CardDesignStep } from "@/app/[locale]/(public)/certify/_components/card-design-step";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { RunRecordStep } from "@/app/[locale]/(public)/certify/_components/run-record-step";
import { WeekSelectStep } from "@/app/[locale]/(public)/certify/_components/week-select-step";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { findInitialWeek } from "@/core/challenge/utils";
import { useCertifiableRaces } from "@/hooks/agent-query/use-certifiable-races";
import { useCreateCertification } from "@/hooks/agent-query/use-create-certification";
import { useCertifyFlow } from "@/hooks/use-certify-flow";
import { useObjectUrl } from "@/hooks/use-object-url";
import { usePresetWeekSelection } from "@/hooks/use-preset-week-selection";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { changeFormikField } from "@/util/formik-util";

const CertifyPage = () => {
  const t = useTranslations("Certify");
  const presetRaceId = Number(useSearchParams().get("raceId")) || null;
  const { isReady } = useRequireLoginPage();
  const { weeks, isLoading } = useCertifiableRaces(presetRaceId, isReady);
  const { formik } = useCreateCertification();
  const { step, goTo } = useCertifyFlow();
  const imageUrl = useObjectUrl(formik.values.image);

  const changeRaceIds = (raceIds: number[]) =>
    changeFormikField(formik, "raceIds", raceIds);

  usePresetWeekSelection(weeks, presetRaceId, changeRaceIds);

  if (!isReady || isLoading) {
    return (
      <>
        <NavBar title={t("title")} />
        <Loading className="flex-1" />
      </>
    );
  }

  const { raceIds } = formik.values;

  if (step === "select") {
    return (
      <WeekSelectStep
        weeks={weeks}
        raceIds={raceIds}
        onRaceIdsChange={changeRaceIds}
        onNext={() => goTo("record")}
      />
    );
  }

  if (step === "record") {
    return (
      <RunRecordStep
        selectedWeek={findInitialWeek(weeks, raceIds[0] ?? null)}
        formik={formik}
        onNext={() => goTo("card")}
      />
    );
  }

  if (step === "card") {
    return (
      <CardDesignStep
        formik={formik}
        imageUrl={imageUrl}
        onDecorate={() => goTo("decorate")}
        onSubmit={formik.submitForm}
      />
    );
  }

  return (
    <>
      <CertifyProgress title="인증카드 꾸미기" current={3} />
      <main className="flex-1 p-5 text-body-regular-14 text-gray-500">
        다음 단계에서 구현
      </main>
    </>
  );
};

export default CertifyPage;
