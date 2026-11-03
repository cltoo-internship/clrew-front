import { useMemo } from "react";

import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import * as yup from "yup";

import { RaceDetail, RaceUpdateFormValues } from "@/core/race/types";
import { toRaceUpdateFormValues, toRaceUpdateRequest } from "@/core/race/utils";
import { RaceAgent } from "@/lib/agent/wrapper/race/race-agent";
import { handleApiErrorToast } from "@/util/error-utils";

const EMPTY_FORM_VALUES: RaceUpdateFormValues = {
  name: "",
  location: "",
  startAt: "",
  imageUrl: "",
  registrationStartDate: "",
  registrationEndDate: "",
  registrationUrl: "",
};

const HTTP_URL_PATTERN = /^https?:\/\/\S+$/;

// 관리자 대회 수정. 대회 정보를 불러온 뒤 폼을 채운다 (enableReinitialize)
export function useUpdateRace(raceId: number, race: RaceDetail | null) {
  const t = useTranslations("Validation");
  const router = useRouter();

  const raceSchema = useMemo(
    () =>
      yup.object({
        name: yup.string().trim().required(t("raceNameRequired")).max(200),
        location: yup
          .string()
          .trim()
          .required(t("raceLocationRequired"))
          .max(300),
        startAt: yup.string().required(t("raceStartAtRequired")),
        imageUrl: yup
          .string()
          .trim()
          .matches(HTTP_URL_PATTERN, {
            message: t("urlInvalid"),
            excludeEmptyString: true,
          }),
        registrationStartDate: yup.string(),
        registrationEndDate: yup
          .string()
          .test(
            "registration-period",
            t("registrationPeriodInvalid"),
            (end, { parent }) =>
              !end ||
              !parent.registrationStartDate ||
              end >= parent.registrationStartDate,
          ),
        registrationUrl: yup
          .string()
          .trim()
          .matches(HTTP_URL_PATTERN, {
            message: t("urlInvalid"),
            excludeEmptyString: true,
          }),
      }),
    [t],
  );

  return useFormik<RaceUpdateFormValues>({
    initialValues: race ? toRaceUpdateFormValues(race) : EMPTY_FORM_VALUES,
    enableReinitialize: true,
    validationSchema: raceSchema,
    onSubmit: async values => {
      try {
        const response = await RaceAgent.updateRace(
          raceId,
          toRaceUpdateRequest(values),
        );

        if (response.statusFlag) {
          toast(response.message);
          router.push("/dashboard/races");
        }

        if (response.error) {
          handleApiErrorToast(response.error);
        }
      } catch (error) {
        handleApiErrorToast(error);
      }
    },
  });
}
