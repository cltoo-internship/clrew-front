import { useMemo, useRef, useState } from "react";

import { useFormik } from "formik";
import { StatusCodes } from "http-status-codes";
import { useTranslations } from "next-intl";
import * as yup from "yup";

import {
  dismissActionToast,
  showActionToast,
} from "@/components/ui/action-toast";
import {
  CertificationFormValues,
  CertificationResultView,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";
import {
  findCertifiedTodayResult,
  parseDuration,
  toCertificationRequest,
} from "@/core/challenge/utils";
import { ChallengeAgent } from "@/lib/agent/wrapper/challenge/challenge-agent";
import { trackEvent } from "@/util/analytics-util";
import {
  ApiRequestError,
  isNetworkFetchError,
  logErrorSafely,
} from "@/util/error-utils";

const isConflictError = (error: unknown) =>
  error instanceof ApiRequestError && error.status === StatusCodes.CONFLICT;

// 서버 검증(@Max)과 같은 값이다. 마지막 등록 단계에서야 400 을 받지 않도록 입력 단계에서 막는다
const MAX_CERTIFICATION_DISTANCE_KM = 1000;

// 대회 당일 23:59 인증 마감 이후 인증을 보냈을 때 서버가 주는 오류 코드
const CERTIFICATION_CLOSED_ERROR_CODE = "E006";

const isCertificationClosedError = (error: unknown) =>
  error instanceof ApiRequestError &&
  error.errorCode === CERTIFICATION_CLOSED_ERROR_CODE;

export function useCreateCertification(presetRaceId: number | null) {
  const t = useTranslations("Validation");
  const tCertify = useTranslations("Certify");
  const tApiError = useTranslations("ApiError");
  const [result, setResult] = useState<CertificationResultView | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const isSendingRef = useRef(false);
  const failureToastIdRef = useRef<string | number | null>(null);

  // 응답을 못 받은 요청은 서버에 저장됐을 수 있다. 그 뒤의 409 만 이미 인증된 것인지 다시 확인한다
  const hadNetworkFailureRef = useRef(false);

  const certificationSchema = useMemo(
    () =>
      yup.object({
        raceIds: yup.array().min(1, t("raceRequired")),
        distanceKm: yup
          .string()
          .required(t("distanceRequired"))
          .test(
            "range",
            t("distanceInvalid"),
            value =>
              Number(value) > 0 &&
              Number(value) <= MAX_CERTIFICATION_DISTANCE_KM,
          ),
        duration: yup
          .string()
          .required(t("durationRequired"))
          .test("duration", t("durationInvalid"), value =>
            Boolean(value && parseDuration(value)),
          ),
      }),
    [t],
  );

  const failSubmit = (description: string, failReason: string) => {
    trackEvent("certify_fail", { fail_reason: failReason });
    setHasFailed(true);
    failureToastIdRef.current = showActionToast({
      tone: "error",
      title: tCertify("submitFailedTitle"),
      description,
    });
  };

  const findRecoveredResult = async (raceIds: number[]) => {
    try {
      const response = await ChallengeAgent.getCertifiableRaces({
        includeRaceId: presetRaceId ?? undefined,
      });
      return findCertifiedTodayResult(response.data ?? [], raceIds);
    } catch {
      return null;
    }
  };

  // 서버 문구는 화면에 내지 않고 콘솔에만 남긴다. 409 는 상태 코드로 뜻이 정해져 고정 문구를 따로 둔다
  const handleSubmitError = async (
    error: unknown,
    { raceIds }: CertificationFormValues,
  ) => {
    logErrorSafely(error);

    if (isConflictError(error) && hadNetworkFailureRef.current) {
      const recovered = await findRecoveredResult(raceIds);
      if (recovered) {
        setResult(recovered);
        setHasFailed(false);
        return;
      }
    }

    if (isNetworkFetchError(error)) {
      hadNetworkFailureRef.current = true;
      failSubmit(tCertify("submitFailedNetwork"), "network");
      return;
    }

    if (isCertificationClosedError(error)) {
      failSubmit(tCertify("closedMessage"), CERTIFICATION_CLOSED_ERROR_CODE);
      return;
    }
    if (isConflictError(error)) {
      failSubmit(tCertify("submitFailedConflict"), "conflict");
      return;
    }
    failSubmit(
      tApiError("unexpected"),
      (error instanceof ApiRequestError && error.errorCode) || "unknown",
    );
  };

  const submit = async (values: CertificationFormValues) => {
    if (isSendingRef.current) return;

    // 3초 안에 재시도해 성공하면 완료 화면에 실패 토스트가 남으므로 먼저 지운다
    if (failureToastIdRef.current !== null) {
      dismissActionToast(failureToastIdRef.current);
      failureToastIdRef.current = null;
    }

    try {
      isSendingRef.current = true;
      const response = await ChallengeAgent.createCertification(
        toCertificationRequest(values),
      );

      if (response.data) {
        trackEvent("certify_run", {
          race_count: values.raceIds.length,
          distance_km: Number(values.distanceKm),
        });
        trackEvent("certify_success", {
          event_ids: response.data.races.map(({ raceId }) => raceId).join(","),
          week_no: response.data.weekNumber,
          weekly_count: response.data.races
            .map(
              ({ myCertificationCount, requiredCount }) =>
                `${myCertificationCount}/${requiredCount}`,
            )
            .join(","),
        });
        setResult(response.data);
        setHasFailed(false);
      }

      if (response.error) {
        logErrorSafely(response.error);
        const { errorCode } = response.error;
        failSubmit(
          errorCode === CERTIFICATION_CLOSED_ERROR_CODE
            ? tCertify("closedMessage")
            : tApiError("unexpected"),
          errorCode || "unknown",
        );
      }
    } catch (error) {
      await handleSubmitError(error, values);
    } finally {
      isSendingRef.current = false;
    }
  };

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
    onSubmit: submit,
  });

  return { formik, result, hasFailed };
}
