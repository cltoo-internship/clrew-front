"use client";

import { useState } from "react";

import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CardDecorationStep } from "@/app/[locale]/(public)/certify/_components/card-decoration-step";
import { CardDesignStep } from "@/app/[locale]/(public)/certify/_components/card-design-step";
import { CertificationCompletion } from "@/app/[locale]/(public)/certify/_components/certification-completion";
import { RunRecordStep } from "@/app/[locale]/(public)/certify/_components/run-record-step";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CertificationCardData } from "@/core/challenge/legacy-types";
import { parseDuration } from "@/core/challenge/utils";
import { useCertifiableRaces } from "@/hooks/agent-query/use-certifiable-races";
import { useCreateCertification } from "@/hooks/agent-query/use-create-certification";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useObjectUrl } from "@/hooks/use-object-url";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { dateToYmdStr } from "@/util/date-util";
import { changeFormikField } from "@/util/formik-util";

type CertifyStep = "record" | "card" | "decorate";

const CertifyPage = () => {
  const t = useTranslations("Certify");
  const presetRaceId = Number(useSearchParams().get("raceId")) || null;
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { races, isLoading } = useCertifiableRaces(presetRaceId, isReady);
  const { formik, result } = useCreateCertification(presetRaceId);
  const imageUrl = useObjectUrl(formik.values.image);
  const [step, setStep] = useState<CertifyStep>("record");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (!isReady || isLoading) {
    return (
      <>
        <NavBar title={t("title")} />
        <Loading className="flex-1" />
      </>
    );
  }

  const { values } = formik;
  const selectedRaces = races.filter(r => values.raceIds.includes(r.raceId));
  const cardData: CertificationCardData = {
    raceShortName: t("raceLabel", {
      name: selectedRaces[0]?.name ?? "",
      others: selectedRaces.length - 1,
    }),
    missionDistanceKm: selectedRaces[0]?.missionDistanceKm ?? 0,
    memberName: myProfile?.name ?? null,
    imageUrl,
    card: values.card,
    runDate: dateToYmdStr(new Date()),
    distanceKm: Number(values.distanceKm) || 0,
    durationSeconds: parseDuration(values.duration) ?? 0,
  };

  if (result) {
    return <CertificationCompletion result={result} cardData={cardData} />;
  }

  const submit = async () => {
    setIsConfirmOpen(false);
    await formik.submitForm();
  };

  return (
    <>
      {step === "record" && (
        <RunRecordStep
          races={races}
          formik={formik}
          onNext={() => setStep("card")}
        />
      )}
      {step === "card" && (
        <CardDesignStep
          cardData={cardData}
          hasImage={!!values.image}
          onImageChange={image => {
            changeFormikField(formik, "image", image);
            changeFormikField(formik, "card", {
              ...values.card,
              template: image ? "PHOTO" : values.card.template,
            });
          }}
          onCardChange={card => changeFormikField(formik, "card", card)}
          onBack={() => setStep("record")}
          onDecorate={() => setStep("decorate")}
          onSubmit={() => setIsConfirmOpen(true)}
        />
      )}
      {step === "decorate" && (
        <CardDecorationStep
          cardData={cardData}
          onDecorationsChange={decorations =>
            changeFormikField(formik, "card", { ...values.card, decorations })
          }
          onDone={() => setStep("card")}
        />
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t("confirmTitle")}
        cancelLabel={t("confirmCancel")}
        confirmLabel={t("confirmSubmit")}
        onConfirm={submit}
        disabled={formik.isSubmitting}
      >
        <p className="text-center">{t("confirmDescription")}</p>
      </ConfirmDialog>
    </>
  );
};

export default CertifyPage;
