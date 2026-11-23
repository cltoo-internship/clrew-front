import { useEffect, useState } from "react";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { WheelPicker } from "@/components/ui/wheel-picker";
import {
  CertifiableWeek,
  CertificationFormValues,
  RecordWheelValue,
} from "@/core/challenge/types";
import {
  formatPace,
  joinDistanceWheelValues,
  joinDurationWheelValues,
  parseDuration,
  splitDistanceWheelValues,
  splitDurationWheelValues,
} from "@/core/challenge/utils";
import { useRecordWheelValues } from "@/hooks/use-record-wheel-values";
import { trackEvent } from "@/util/analytics-util";
import { formatMonthDayWithWeekday, pad2 } from "@/util/date-util";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

import type { FormikProps } from "formik";

// 휠 맨 위 칸은 아직 고르지 않은 "--" 이고, 그 아래로 0 부터 이어진다
const createWheelOptions = (
  count: number,
  format: (value: number) => string,
) => ["--", ...Array.from({ length: count }, (_, value) => format(value))];

const KM_OPTIONS = createWheelOptions(100, String);
const KM_FRACTION_OPTIONS = createWheelOptions(100, pad2);
const HOUR_OPTIONS = createWheelOptions(24, pad2);
const MINUTE_OPTIONS = createWheelOptions(60, pad2);
const SECOND_OPTIONS = MINUTE_OPTIONS;

const UNIT_CLASS_NAME = "relative shrink-0 text-body-regular-12 text-gray-500";

interface RecordWheelProps {
  options: string[];
  value: RecordWheelValue;
  ariaLabel: string;
  onChange: (value: RecordWheelValue) => void;
}

// "--" 칸이 0번이라 값과 칸 번호가 하나씩 어긋난다. 그 변환을 여기서만 한다
const RecordWheel = ({
  options,
  value,
  ariaLabel,
  onChange,
}: RecordWheelProps) => (
  <WheelPicker
    options={options}
    selectedIndex={value === null ? 0 : value + 1}
    onChange={index => onChange(index === 0 ? null : index - 1)}
    ariaLabel={ariaLabel}
    className="relative min-w-0 flex-1"
  />
);

interface RecordFieldProps {
  label: string;
  children: React.ReactNode;
}

const RecordField = ({ label, children }: RecordFieldProps) => (
  <div
    role="group"
    aria-label={label}
    className="rounded-12 bg-[#f7f7f7] px-2.5 pb-2 pt-2.5 focus-within:ring-2 focus-within:ring-gray-950"
  >
    <span className="block px-1 text-body-regular-12 text-gray-500">
      {label}
    </span>
    <div className="relative mt-1 flex items-center gap-0.5 px-1.5">
      {/* 고른 값이 놓이는 가운데 칸 표시 */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 rounded-8 bg-white"
      />
      {children}
    </div>
  </div>
);

interface RunRecordStepProps {
  selectedWeek: CertifiableWeek | null;
  formik: FormikProps<CertificationFormValues>;
  onNext: () => void;
}

export const RunRecordStep = ({
  selectedWeek,
  formik,
  onNext,
}: RunRecordStepProps) => {
  const t = useTranslations("Certify");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { values } = formik;
  // "--" 로 남겨 둔 칸은 폼 값(문자열)만으로는 0 과 구분할 수 없어서 휠 값을 따로 들고 있는다.
  // 다음 단계에 갔다 돌아오면 폼 값에서 다시 만든다
  const [distanceWheelValues, replaceDistanceWheelValue] = useRecordWheelValues(
    splitDistanceWheelValues(values.distanceKm),
  );
  const [durationWheelValues, replaceDurationWheelValue] = useRecordWheelValues(
    splitDurationWheelValues(values.duration),
  );
  const distanceKm = Number(values.distanceKm) || 0;
  const durationSeconds = parseDuration(values.duration) ?? 0;
  const pace = formatPace(distanceKm, durationSeconds);

  // 검증은 여기서 하지 않고 아래 effect 에 맡긴다 (마지막 인자 false)
  const changeDistanceWheel = (position: number, value: RecordWheelValue) =>
    changeFormikField(
      formik,
      "distanceKm",
      joinDistanceWheelValues(replaceDistanceWheelValue(position, value)),
      false,
    );

  const changeDurationWheel = (position: number, value: RecordWheelValue) =>
    changeFormikField(
      formik,
      "duration",
      joinDurationWheelValues(replaceDurationWheelValue(position, value)),
      false,
    );

  // formik.setFieldValue 의 검증은 마지막으로 그려진 값에 그 필드 하나만 바꿔서 돈다.
  // 거리 휠과 시간 휠이 거의 동시에 멈춤 → 거리 "5.20" 반영 → 다시 그려지기 전에 시간 "00:28:48" 반영
  // → 시간 쪽 검증은 거리가 아직 "" 인 값으로 돌아 "거리를 골라 주세요" 오류가 남는다.
  // 그래서 값이 화면에 반영된 뒤에 전체를 한 번 검증한다
  const { validateForm } = formik;
  useEffect(() => {
    validateForm();
  }, [values.distanceKm, values.duration, validateForm]);

  const openConfirm = () => {
    trackEvent("certify_record_input", {
      distance: distanceKm,
      duration: durationSeconds,
      pace: distanceKm > 0 ? Math.round(durationSeconds / distanceKm) : 0,
    });
    setIsConfirmOpen(true);
  };
  const distanceError = getFormikFieldError(formik, "distanceKm");
  const durationError = getFormikFieldError(formik, "duration");
  const [kilometers, kilometerFraction] = distanceWheelValues;
  const [hours, minutes, seconds] = durationWheelValues;

  return (
    <>
      <CertifyProgress title={t("title")} current={2} />
      <main className="flex-1 px-5 pb-6 pt-[17px]">
        {selectedWeek && (
          <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#f5f5f5] pl-1.5 pr-3 text-body-medium-12 text-gray-950">
            <span className="grid size-[18px] place-items-center rounded-full bg-gray-950 text-brand-500">
              <Check size={11} strokeWidth={3} />
            </span>
            {t("selectedChip", {
              weekNumber: selectedWeek.weekNumber,
              count: values.raceIds.length,
            })}
          </span>
        )}
        <h2 className="mt-4 whitespace-pre-line text-title-bold-22">
          {t("recordTitle")}
        </h2>
        <p className="mt-1.5 text-body-regular-13 text-gray-500">
          {t("recordDescription", {
            date: formatMonthDayWithWeekday(new Date()),
          })}
        </p>
        {/* 휠이 거리 2개, 시간 3개라 칸 너비를 2:3 으로 나눈다 */}
        <div className="mt-[18px] grid grid-cols-[2fr_3fr] gap-2">
          <RecordField label={t("distance")}>
            <RecordWheel
              options={KM_OPTIONS}
              value={kilometers}
              ariaLabel={t("distanceIntegerWheel")}
              onChange={value => changeDistanceWheel(0, value)}
            />
            <span
              aria-hidden="true"
              className="relative shrink-0 text-title-bold-20 text-gray-950"
            >
              .
            </span>
            <RecordWheel
              options={KM_FRACTION_OPTIONS}
              value={kilometerFraction}
              ariaLabel={t("distanceFractionWheel")}
              onChange={value => changeDistanceWheel(1, value)}
            />
          </RecordField>
          <RecordField label={t("duration")}>
            <RecordWheel
              options={HOUR_OPTIONS}
              value={hours}
              ariaLabel={t("hourWheel")}
              onChange={value => changeDurationWheel(0, value)}
            />
            <span aria-hidden="true" className={UNIT_CLASS_NAME}>
              {t("hourUnit")}
            </span>
            <RecordWheel
              options={MINUTE_OPTIONS}
              value={minutes}
              ariaLabel={t("minuteWheel")}
              onChange={value => changeDurationWheel(1, value)}
            />
            <span aria-hidden="true" className={UNIT_CLASS_NAME}>
              {t("minuteUnit")}
            </span>
            <RecordWheel
              options={SECOND_OPTIONS}
              value={seconds}
              ariaLabel={t("secondWheel")}
              onChange={value => changeDurationWheel(2, value)}
            />
            <span aria-hidden="true" className={UNIT_CLASS_NAME}>
              {t("secondUnit")}
            </span>
          </RecordField>
        </div>
        {[distanceError, durationError].map(
          error =>
            error && (
              <p
                key={error.message}
                className="mt-1.5 text-body-regular-12 text-red-500"
              >
                {error.message}
              </p>
            ),
        )}
        <p className="mt-3.5 text-body-regular-13 text-gray-500">
          {t("pace")}
          <strong className="ml-2.5 font-bold text-gray-950">
            {pace ? `${pace}/km` : `-'--"`}
          </strong>
          <span className="ml-3">· {t("autoCalculated")}</span>
        </p>
      </main>

      <BottomActionBar className="flex-col border-t-0">
        <CertifyCtaButton disabled={!formik.isValid} onClick={openConfirm}>
          {t("nextStep")}
        </CertifyCtaButton>
        <p className="text-center text-body-regular-12 text-gray-500">
          {t("recordConfirmFooter")}
        </p>
      </BottomActionBar>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={t("recordConfirmTitle")}
        cancelLabel={t("recordConfirmCancel")}
        confirmLabel={t("nextStep")}
        onCancel={() =>
          trackEvent("certify_confirm_modal", { action: "recheck" })
        }
        onConfirm={() => {
          trackEvent("certify_confirm_modal", { action: "next" });
          setIsConfirmOpen(false);
          onNext();
        }}
      >
        <p className="whitespace-pre-line text-center">
          {t("recordConfirmDescription")}
        </p>
      </ConfirmDialog>
    </>
  );
};
