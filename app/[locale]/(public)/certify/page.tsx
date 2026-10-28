"use client";

import { AlertTriangle, Bookmark, Camera, Flag, Lock, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { CertificationComplete } from "@/app/[locale]/(public)/certify/_components/certification-complete";
import { FormSection } from "@/app/[locale]/(public)/certify/_components/form-section";
import { RacePicker } from "@/app/[locale]/(public)/certify/_components/race-picker";
import { TemplatePicker } from "@/app/[locale]/(public)/certify/_components/template-picker";
import {
  CertificationCard,
  CertificationCardData,
} from "@/components/challenge/certification-card";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { formatPace, parseDuration } from "@/core/challenge/utils";
import { useCertifiableRaces } from "@/hooks/agent-query/use-certifiable-races";
import { useCreateCertification } from "@/hooks/agent-query/use-create-certification";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useObjectUrl } from "@/hooks/use-object-url";
import { useRaceFormatter } from "@/hooks/use-race-formatter";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { dateToYmdStr, formatMonthDayWithWeekday } from "@/util/date-util";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

// ?raceId= 로 들어오면 이벤트가 고정된다. 인증하면 같은 화면이 완료 안내로 바뀐다.
const CertifyPage = () => {
  const t = useTranslations("Certify");
  const { formatDday, formatMission } = useRaceFormatter();
  const presetRaceId = Number(useSearchParams().get("raceId")) || null;
  const { isReady } = useRequireLoginPage();
  const { myProfile } = useMyProfile();
  const { races, isLoading } = useCertifiableRaces(isReady);
  const { formik, result } = useCreateCertification(presetRaceId);
  const imageUrl = useObjectUrl(formik.values.image);

  if (!isReady || isLoading) {
    return (
      <>
        <NavBar left="close" title={t("title")} />
        <Loading className="flex-1" />
      </>
    );
  }

  const { values } = formik;
  const race = races.find(r => r.raceId === values.raceId) ?? null;
  const distanceKm = Number(values.distanceKm) || 0;
  const durationSeconds = parseDuration(values.duration) ?? 0;
  const pace = formatPace(distanceKm, durationSeconds);
  const isShorterThanMission =
    race && distanceKm > 0 && distanceKm < race.missionDistanceKm;

  const card: CertificationCardData = {
    raceShortName: race?.shortName ?? "",
    missionDistanceKm: race?.missionDistanceKm ?? 1,
    memberName: myProfile?.name ?? null,
    imageUrl,
    template: values.template,
    runDate: dateToYmdStr(new Date()),
    distanceKm,
    durationSeconds,
  };

  if (result && race) {
    return (
      <CertificationComplete
        raceId={race.raceId}
        certificationOrder={result.certificationOrder}
        card={card}
      />
    );
  }

  return (
    <>
      <NavBar left="close" title={t("title")} />
      <form
        id="certify-form"
        onSubmit={formik.handleSubmit}
        className="flex-1 pb-5"
      >
        <FormSection
          step={1}
          title={t("raceStep")}
          aside={presetRaceId ? t("autoSelected") : undefined}
        >
          {presetRaceId ? (
            race && (
              <div className="flex items-center gap-2.5 rounded-12 bg-gray-25 px-3.5 py-3">
                <span className="text-label-semibold-12 tabular-nums">
                  {formatDday(race.startAt)}
                </span>
                <span className="flex-1 truncate text-body-medium-15">
                  {race.name}
                </span>
                <Lock size={16} className="text-gray-400" />
              </div>
            )
          ) : (
            <RacePicker
              races={races}
              value={values.raceId}
              onChange={id => changeFormikField(formik, "raceId", id)}
            />
          )}
          <div
            className={cn(
              "mt-2.5 flex items-center gap-2.5 rounded-12 px-3.5 py-3",
              race ? "bg-brand-100" : "bg-gray-25",
            )}
          >
            <Flag size={18} />
            <span className="text-title-semibold-14">{t("mission")}</span>
            <span
              className={cn(
                "ml-auto text-body-medium-15",
                !race && "text-gray-400",
              )}
            >
              {race
                ? formatMission(race.missionDistanceKm)
                : t("missionPlaceholder")}
            </span>
          </div>
          {race?.certifiedByMe && (
            <Notice icon={AlertTriangle} tone="yellow" className="mt-2.5">
              {t("alreadyCertified")}
            </Notice>
          )}
        </FormSection>

        <FormSection step={2} title={t("imageStep")} aside={t("imageAside")}>
          <div className="grid grid-cols-[116px_1fr] items-start gap-3">
            <CertificationCard certification={card} compact showRace={!!race} />
            <div className="grid gap-2">
              {values.image ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  fontSize="16_bold"
                  onClick={() => changeFormikField(formik, "image", null)}
                >
                  <X size={16} strokeWidth={2.4} /> {t("removePhoto")}
                </Button>
              ) : (
                <Button
                  asChild
                  variant="line"
                  size="md"
                  fontSize="16_bold"
                  className="cursor-pointer"
                >
                  <label>
                    <Camera size={18} /> {t("uploadPhoto")}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={e =>
                        changeFormikField(
                          formik,
                          "image",
                          e.target.files?.[0] ?? null,
                        )
                      }
                    />
                  </label>
                </Button>
              )}
              <p className="text-body-regular-12 text-gray-500">
                {t(values.image ? "photoHint" : "templateHint")}
              </p>
              {!values.image && (
                <TemplatePicker
                  value={values.template}
                  onChange={template =>
                    changeFormikField(formik, "template", template)
                  }
                />
              )}
            </div>
          </div>
        </FormSection>

        <FormSection step={3} title={t("runStep")}>
          <div className="flex items-center justify-between rounded-12 bg-gray-25 px-3.5 py-3">
            <span className="text-title-semibold-14">{t("runDate")}</span>
            <span className="flex items-center gap-1.5 text-body-medium-15 tabular-nums">
              {t("today", { date: formatMonthDayWithWeekday(new Date()) })}
              <Lock size={14} className="text-gray-400" />
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <label className="min-w-0">
              <span className="mb-2 block text-title-semibold-14 text-gray-800">
                {t("distance")}
              </span>
              <span className="flex h-[52px] items-center gap-2 rounded-8 border border-gray-200 px-3.5 focus-within:border-gray-950">
                <input
                  value={values.distanceKm}
                  onChange={e =>
                    changeFormikField(
                      formik,
                      "distanceKm",
                      e.target.value.replace(/[^\d.]/g, ""),
                    )
                  }
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-label={t("distanceLabel")}
                  className="min-w-0 flex-1 bg-transparent text-[17px] font-semibold tabular-nums outline-none placeholder:text-gray-300"
                />
                <span className="text-body-regular-14 text-gray-500">km</span>
              </span>
            </label>
            <label className="min-w-0">
              <span className="mb-2 block text-title-semibold-14 text-gray-800">
                {t("duration")}
              </span>
              <span className="flex h-[52px] items-center rounded-8 border border-gray-200 px-3.5 focus-within:border-gray-950">
                <input
                  value={values.duration}
                  onChange={e =>
                    changeFormikField(
                      formik,
                      "duration",
                      e.target.value.replace(/[^\d:]/g, ""),
                    )
                  }
                  inputMode="numeric"
                  placeholder="00:00:00"
                  aria-label={t("duration")}
                  className="min-w-0 flex-1 bg-transparent text-[17px] font-semibold tabular-nums outline-none placeholder:text-gray-300"
                />
              </span>
            </label>
          </div>
          {formik.touched.duration &&
            formik.errors.duration &&
            values.duration && (
              <p className="mt-1.5 text-body-regular-12 text-red-500">
                {formik.errors.duration}
              </p>
            )}
          <div className="mt-2.5 flex items-center justify-between rounded-12 bg-gray-25 px-3.5 py-3">
            <span className="text-title-semibold-14">{t("pace")}</span>
            <span
              className={cn(
                "text-[17px] font-extrabold tabular-nums",
                !pace && "text-gray-300",
              )}
            >
              {pace || `-'--"`}{" "}
              <span className="text-body-regular-12 font-normal text-gray-500">
                {t("paceAside")}
              </span>
            </span>
          </div>
          {isShorterThanMission && (
            <Notice icon={AlertTriangle} tone="yellow" className="mt-2.5">
              {t("shorterThanMission", {
                mission: formatMission(race.missionDistanceKm),
              })}
            </Notice>
          )}
        </FormSection>

        <div className="mt-5 px-5">
          <Notice icon={Bookmark} tone="blue">
            {t.rich("notice", { b: chunks => <b>{chunks}</b> })}
          </Notice>
        </div>
      </form>

      <BottomActionBar>
        <Button
          type="submit"
          form="certify-form"
          variant="ink"
          size="lg"
          disabled={
            !formik.isValid || formik.isSubmitting || race?.certifiedByMe
          }
        >
          {t("submit")}
        </Button>
      </BottomActionBar>
    </>
  );
};

export default CertifyPage;
