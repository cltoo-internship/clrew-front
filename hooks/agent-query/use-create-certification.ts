import { useMemo, useState } from "react";

import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import { CertificationTemplate } from "@/core/challenge/enums";
import { CreateCertificationResponse } from "@/core/challenge/types";
import { parseDuration } from "@/core/challenge/utils";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

interface CertificationFormValues {
  raceId: number | null;
  image: File | null;
  template: CertificationTemplate;
  distanceKm: string;
  duration: string;
}

export function useCreateCertification(presetRaceId: number | null) {
  const t = useTranslations("Validation");
  const certificationSchema = useMemo(
    () =>
      yup.object({
        raceId: yup.number().nullable().required(t("raceRequired")),
        distanceKm: yup
          .string()
          .required(t("distanceRequired"))
          .test("positive", t("distanceInvalid"), value => Number(value) > 0),
        duration: yup
          .string()
          .required(t("durationRequired"))
          .test("duration", t("durationInvalid"), value =>
            Boolean(value && parseDuration(value)),
          ),
      }),
    [t],
  );

  const [result, setResult] = useState<CreateCertificationResponse | null>(
    null,
  );

  const formik = useFormik<CertificationFormValues>({
    initialValues: {
      raceId: presetRaceId,
      image: null,
      template: "TRACK",
      distanceKm: "",
      duration: "",
    },
    validationSchema: certificationSchema,
    validateOnMount: true,
    onSubmit: async values => {
      const durationSeconds = parseDuration(values.duration);
      if (values.raceId === null || durationSeconds === null) return;

      try {
        const response = await ChallengeAgent.createCertification(
          values.raceId,
          {
            distanceKm: Number(values.distanceKm),
            durationSeconds,
            template: values.template,
            image: values.image,
          },
        );

        if (response.data) {
          setResult(response.data);
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });

  return { formik, result };
}
