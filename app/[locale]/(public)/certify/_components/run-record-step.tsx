import { useState } from "react";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { CertifyCtaButton } from "@/app/[locale]/(public)/certify/_components/certify-cta-button";
import { CertifyProgress } from "@/app/[locale]/(public)/certify/_components/certify-progress";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  CertifiableWeek,
  CertificationFormValues,
} from "@/core/challenge/types";
import {
  formatDistanceInput,
  formatDurationInput,
  formatPace,
  parseDuration,
} from "@/core/challenge/utils";
import { trackEvent } from "@/util/analytics-util";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { changeFormikField, getFormikFieldError } from "@/util/formik-util";

import type { FormikProps } from "formik";

interface RecordFieldProps {
  label: string;
  value: string;
  placeholder: string;
  inputMode: "decimal" | "numeric";
  onChange: (value: string) => void;
}

const RecordField = ({ label, onChange, ...inputProps }: RecordFieldProps) => (
  <label className="block rounded-12 bg-[#f7f7f7] px-3.5 pb-2 pt-2.5 focus-within:ring-2 focus-within:ring-gray-950">
    <span className="block text-body-regular-12 text-gray-500">{label}</span>
    <Input
      variant="plain"
      onChange={e => onChange(e.target.value)}
      {...inputProps}
    />
  </label>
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
  const distanceKm = Number(values.distanceKm) || 0;
  const durationSeconds = parseDuration(values.duration) ?? 0;
  const pace = formatPace(distanceKm, durationSeconds);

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
        <div className="mt-[18px] grid grid-cols-2 gap-2">
          <RecordField
            label={t("distance")}
            value={values.distanceKm}
            placeholder="0.00"
            inputMode="decimal"
            onChange={value =>
              changeFormikField(
                formik,
                "distanceKm",
                formatDistanceInput(value),
              )
            }
          />
          <RecordField
            label={t("duration")}
            value={values.duration}
            placeholder="00:00:00"
            inputMode="numeric"
            onChange={value =>
              changeFormikField(formik, "duration", formatDurationInput(value))
            }
          />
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

      <BottomActionBar className="border-t-0">
        <CertifyCtaButton disabled={!formik.isValid} onClick={openConfirm}>
          {t("nextStep")}
        </CertifyCtaButton>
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
        <dl className="grid grid-cols-3 rounded-12 bg-gray-25 py-3 text-center tabular-nums">
          {[
            { label: t("distance"), value: values.distanceKm },
            { label: t("duration"), value: values.duration },
            { label: t("pace"), value: pace ? `${pace}/km` : "-" },
          ].map(({ label, value }) => (
            <div key={label}>
              <dd className="text-title-semibold-14 text-gray-950">{value}</dd>
              <dt className="text-body-regular-12 text-gray-500">{label}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 whitespace-pre-line text-center">
          {t("recordConfirmDescription")}
        </p>
        <p className="mt-2 text-center text-body-regular-12 text-gray-400">
          {t("recordConfirmFooter")}
        </p>
      </ConfirmDialog>
    </>
  );
};
