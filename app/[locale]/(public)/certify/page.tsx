"use client";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CardDecorationStep } from "@/app/[locale]/(public)/certify/_components/card-decoration-step";
import { CardDesignStep } from "@/app/[locale]/(public)/certify/_components/card-design-step";
import { CertificationCompletion } from "@/app/[locale]/(public)/certify/_components/certification-completion";
import { RunRecordStep } from "@/app/[locale]/(public)/certify/_components/run-record-step";
import { WeekSelectStep } from "@/app/[locale]/(public)/certify/_components/week-select-step";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import {
  findInitialWeek,
  toCardPreviewData,
  toCertificationPayload,
} from "@/core/challenge/utils";
import { useCertifiableRaces } from "@/hooks/agent-query/use-certifiable-races";
import { useCreateCertification } from "@/hooks/agent-query/use-create-certification";
import { useCertifyFlow } from "@/hooks/use-certify-flow";
import { useObjectUrl } from "@/hooks/use-object-url";
import { usePresetWeekSelection } from "@/hooks/use-preset-week-selection";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { trackEvent } from "@/util/analytics-util";
import { changeFormikField } from "@/util/formik-util";

const CertifyPage = () => {
  const t = useTranslations("Certify");
  const presetRaceId = Number(useSearchParams().get("raceId")) || null;
  const { isReady } = useRequireLoginPage();
  const { weeks, isLoading } = useCertifiableRaces(presetRaceId, isReady);
  const { formik, result, hasFailed } = useCreateCertification(presetRaceId);
  const { step, goTo, setBackGuard } = useCertifyFlow();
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

  const { values } = formik;
  const { raceIds } = values;

  if (result) {
    return (
      <CertificationCompletion
        result={result}
        certification={{
          ...toCardPreviewData(values, imageUrl),
          card: toCertificationPayload(values.draft, values.image).card,
        }}
        exitPath={presetRaceId ? `/races/${presetRaceId}?tab=run` : "/"}
      />
    );
  }

  if (step === "select") {
    return (
      <WeekSelectStep
        weeks={weeks}
        raceIds={raceIds}
        onRaceIdsChange={changeRaceIds}
        onNext={() => {
          trackEvent("certify_week_select", {
            week_no:
              findInitialWeek(weeks, raceIds[0] ?? null)?.weekNumber ?? 0,
            event_count: raceIds.length,
          });
          goTo("record");
        }}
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
        hasFailed={hasFailed}
        onDecorate={() => goTo("decorate")}
        onSubmit={formik.submitForm}
      />
    );
  }

  return (
    <CardDecorationStep
      formik={formik}
      imageUrl={imageUrl}
      setBackGuard={setBackGuard}
      hasFailed={hasFailed}
      onSubmit={formik.submitForm}
    />
  );
};

export default CertifyPage;
