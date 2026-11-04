import { useMemo, useState } from "react";

import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  CertificationCardDesign,
  CertificationFormValues,
  CreateCertificationResponse,
} from "@/core/challenge/legacy-types";
import { parseDuration } from "@/core/challenge/utils";
import { ChallengeMockAgent } from "@/lib/mock/mock-challenge-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const DEFAULT_CARD_DESIGN: CertificationCardDesign = {
  template: "NEON",
  ratio: "FEED",
  showRecord: true,
  showRaceName: true,
  decorations: [],
};

export function useCreateCertification(presetRaceId: number | null) {
  const t = useTranslations("Validation");
  const certificationSchema = useMemo(
    () =>
      yup.object({
        raceIds: yup.array().min(1, t("raceRequired")),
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
      raceIds: presetRaceId ? [presetRaceId] : [],
      distanceKm: "",
      duration: "",
      image: null,
      card: DEFAULT_CARD_DESIGN,
    },
    validationSchema: certificationSchema,
    validateOnMount: true,
    onSubmit: async values => {
      const durationSeconds = parseDuration(values.duration);
      if (durationSeconds === null) return;

      try {
        const response = await ChallengeMockAgent.createCertification({
          raceIds: values.raceIds,
          distanceKm: Number(values.distanceKm),
          durationSeconds,
          card: values.card,
          image: values.image,
        });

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
