import Link from "next/link";
import { useTranslations } from "next-intl";

import { ChallengePicker } from "@/app/[locale]/(public)/certify/_components/challenge-picker";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/tag";
import {
  CertifiableRace,
  CertificationFormValues,
} from "@/core/challenge/legacy-types";
import {
  formatDistanceInput,
  formatDurationInput,
  formatPace,
  parseDuration,
} from "@/core/challenge/utils";
import { formatMonthDayWithWeekday } from "@/util/date-util";
import { changeFormikField } from "@/util/formik-util";

import type { FormikProps } from "formik";

const RECORD_INPUT_CLASS_NAME =
  "text-body-medium-16 tabular-nums placeholder:text-gray-300";

interface RunRecordStepProps {
  races: CertifiableRace[];
  formik: FormikProps<CertificationFormValues>;
  onNext: () => void;
}

export const RunRecordStep = ({
  races,
  formik,
  onNext,
}: RunRecordStepProps) => {
  const t = useTranslations("Certify");
  const { values } = formik;
  const pace = formatPace(
    Number(values.distanceKm) || 0,
    parseDuration(values.duration) ?? 0,
  );

  return (
    <>
      <NavBar title={t("title")} />
      <main className="flex-1 px-5 pb-6">
        <section className="pt-3">
          <h2 className="text-title-bold-16">{t("challengeStep")}</h2>
          <p className="mb-3 mt-0.5 text-body-regular-12 text-gray-500">
            {t("challengeStepDescription")}
          </p>
          {races.length === 0 ? (
            <>
              <EmptyState
                title={t("emptyTitle")}
                description={t("emptyDescription")}
              />
              <Button asChild variant="line" size="md" fontSize="14_bold">
                <Link href="/races/search">{t("browseRaces")}</Link>
              </Button>
            </>
          ) : (
            <ChallengePicker
              races={races}
              value={values.raceIds}
              onChange={raceIds =>
                changeFormikField(formik, "raceIds", raceIds)
              }
            />
          )}
        </section>

        <section className="mt-7">
          <h2 className="text-title-bold-16">{t("runStep")}</h2>
          <p className="mb-3 mt-0.5 text-body-regular-12 text-gray-500">
            {t("runStepDescription")}
          </p>
          <div className="flex items-center justify-between rounded-8 bg-gray-25 px-3.5 py-3">
            <span className="flex items-center gap-2 text-body-regular-14 text-gray-600">
              {t("runDate")} <Tag>{t("todayOnly")}</Tag>
            </span>
            <span className="text-title-semibold-14 tabular-nums">
              {formatMonthDayWithWeekday(new Date())}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label>
              <span className="mb-1.5 block text-body-regular-12 text-gray-500">
                {t("distance")}
              </span>
              <Input
                variant="filled"
                value={values.distanceKm}
                onChange={e =>
                  changeFormikField(
                    formik,
                    "distanceKm",
                    formatDistanceInput(e.target.value),
                  )
                }
                inputMode="decimal"
                placeholder="0.00"
                className={RECORD_INPUT_CLASS_NAME}
              />
            </label>
            <label>
              <span className="mb-1.5 block text-body-regular-12 text-gray-500">
                {t("duration")}
              </span>
              <Input
                variant="filled"
                value={values.duration}
                onChange={e =>
                  changeFormikField(
                    formik,
                    "duration",
                    formatDurationInput(e.target.value),
                  )
                }
                inputMode="numeric"
                placeholder="00:00:00"
                className={RECORD_INPUT_CLASS_NAME}
              />
            </label>
          </div>
          {formik.touched.duration &&
            formik.errors.duration &&
            values.duration && (
              <p className="mt-1.5 text-body-regular-12 text-red-500">
                {formik.errors.duration}
              </p>
            )}
          <div className="mt-3 flex items-center justify-between rounded-8 bg-gray-25 px-3.5 py-3">
            <span className="flex items-center gap-2 text-body-regular-14 text-gray-600">
              {t("pace")} <Tag>{t("autoCalculated")}</Tag>
            </span>
            <span className="text-title-bold-16 tabular-nums">
              {pace ? `${pace}/km` : `-'--"`}
            </span>
          </div>
        </section>
      </main>

      <BottomActionBar className="flex-col">
        <Button
          variant="ink"
          size="lg"
          disabled={!formik.isValid}
          onClick={onNext}
        >
          {t("next")}
        </Button>
        <p className="text-body-regular-12 text-gray-500">{t("notice")}</p>
      </BottomActionBar>
    </>
  );
};
