import { useMemo } from "react";

import { useFormik } from "formik";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  CertificationFormValues,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import { parseDuration } from "@/core/challenge/utils";

export function useCreateCertification() {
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

  const formik = useFormik<CertificationFormValues>({
    initialValues: {
      raceIds: [],
      distanceKm: "",
      duration: "",
      image: null,
      draft: {
        template: null,
        colorIndex: 0,
        record: DEFAULT_CARD_RECORD,
        stickers: [],
      },
    },
    validationSchema: certificationSchema,
    validateOnMount: true,
    // 인증 등록은 카드를 다 만든 뒤에 연결한다
    onSubmit: () => {},
  });

  return { formik };
}
