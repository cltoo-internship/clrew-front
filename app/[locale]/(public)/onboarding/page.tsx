"use client";

import { useState } from "react";

import { Plane, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { NavBar } from "@/components/layout/nav-bar";
import { OnboardingProgress } from "@/components/member/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { RunningKeywordTypes, RunningPaceTypes } from "@/core/member/enums";
import { useSaveOnboarding } from "@/hooks/agent-query/use-save-onboarding";
import { useUpcomingRaces } from "@/hooks/agent-query/use-upcoming-races";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useRequireLoginPage } from "@/hooks/use-require-login-page";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

const KEYWORDS = Object.values(RunningKeywordTypes).map(k => k.value);
const PACES = Object.values(RunningPaceTypes).map(p => p.value);
const RACE_SEARCH_SIZE = 5;

const OnboardingPage = () => {
  const t = useTranslations("Onboarding");
  const tEnums = useTranslations("Enums");
  const { isReady } = useRequireLoginPage();
  const {
    formik,
    leaveOnboardingWithoutSaving,
    saveOnboardingWithoutRunningPace,
  } = useSaveOnboarding(useSearchParams().get("redirect"));
  const [step, setStep] = useState<1 | 2>(1);
  const [raceKeyword, setRaceKeyword] = useState("");
  const debouncedRaceKeyword = useDebouncedValue(raceKeyword.trim());
  const { races } = useUpcomingRaces(
    { keyword: debouncedRaceKeyword, size: RACE_SEARCH_SIZE },
    isReady && !!debouncedRaceKeyword,
  );
  const { values } = formik;

  const toggleKeyword = (keyword: (typeof KEYWORDS)[number]) =>
    changeFormikField(
      formik,
      "interestKeywords",
      values.interestKeywords.includes(keyword)
        ? values.interestKeywords.filter(k => k !== keyword)
        : [...values.interestKeywords, keyword],
    );

  const searchResults = debouncedRaceKeyword
    ? races.filter(race => !values.bookmarkedRaces.some(r => r.id === race.id))
    : [];

  return (
    <>
      <NavBar
        onBack={step === 2 ? () => setStep(1) : undefined}
        right={
          <Button
            variant="ghost"
            size="sm"
            fontSize={null}
            disabled={formik.isSubmitting}
            onClick={
              step === 1
                ? leaveOnboardingWithoutSaving
                : saveOnboardingWithoutRunningPace
            }
            className="text-label-semibold-13 text-gray-500"
          >
            {t("skip")}
          </Button>
        }
      />
      <form
        onSubmit={formik.handleSubmit}
        className="flex flex-1 flex-col px-5 pb-8"
      >
        <OnboardingProgress step={step} />

        {step === 1 ? (
          <>
            <Card asChild tone="tint" radius="12" padding="sm" className="mt-5">
              <div>
                <p className="text-title-semibold-14">{t("introTitle")}</p>
                <p className="mt-0.5 text-body-regular-12 text-gray-600">
                  {t("introDescription")}
                </p>
              </div>
            </Card>
            <h2 className="mt-5 text-title-bold-22">{t("keywordTitle")}</h2>
            <p className="mt-1 text-body-regular-14 text-gray-500">
              {t("keywordDescription")}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {KEYWORDS.map(keyword => (
                <Chip
                  key={keyword}
                  variant="outline"
                  selected={values.interestKeywords.includes(keyword)}
                  onClick={() => toggleKeyword(keyword)}
                >
                  {tEnums(`RunningKeyword.${keyword}`)}
                </Chip>
              ))}
            </div>
            {values.interestKeywords.includes("TRAVEL_RUN") && (
              <p className="mt-4 flex gap-2 rounded-8 bg-gray-25 px-3 py-2.5 text-body-regular-12 text-gray-600">
                <Plane size={14} className="mt-0.5 shrink-0" />
                {t("travelNotice")}
              </p>
            )}
            <div className="flex-1" />
            <Button
              type="button"
              variant="ink"
              size="lg"
              className="mt-8"
              disabled={values.interestKeywords.length === 0}
              onClick={() => setStep(2)}
            >
              {t("next")}
            </Button>
          </>
        ) : (
          <>
            <h2 className="mt-5 text-title-bold-22">{t("paceTitle")}</h2>
            <div role="radiogroup" className="mt-4 grid gap-2">
              {PACES.map(pace => {
                const selected = values.runningPace === pace;
                return (
                  <Button
                    key={pace}
                    variant="option"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      changeFormikField(formik, "runningPace", pace)
                    }
                  >
                    <span
                      className={cn(
                        "size-5 shrink-0 rounded-full border-2",
                        selected
                          ? "border-gray-950 bg-gray-950 ring-2 ring-inset ring-white"
                          : "border-gray-300 bg-white",
                      )}
                    />
                    <span>
                      <span className="block text-title-semibold-14">
                        {tEnums(`RunningPace.${pace}`)}
                      </span>
                      {pace !== "UNKNOWN" && (
                        <span className="text-body-regular-12 text-gray-500">
                          {t(`paceDescription.${pace}`)}
                        </span>
                      )}
                    </span>
                  </Button>
                );
              })}
            </div>

            <h3 className="mt-7 text-title-semibold-14">{t("raceTitle")}</h3>
            <Input
              variant="filled"
              value={raceKeyword}
              onChange={e => setRaceKeyword(e.target.value)}
              placeholder={t("racePlaceholder")}
              aria-label={t("racePlaceholder")}
              leftElement={<Search size={16} className="text-gray-400" />}
              containerClassName="mt-2"
              className="h-11 text-body-regular-14"
            />
            {searchResults.length > 0 && (
              <ul className="mt-1 rounded-8 border border-gray-100">
                {searchResults.map(race => (
                  <li key={race.id}>
                    <Button
                      variant="ghost"
                      size="row"
                      fontSize={null}
                      onClick={() => {
                        changeFormikField(formik, "bookmarkedRaces", [
                          ...values.bookmarkedRaces,
                          { id: race.id, name: race.name },
                        ]);
                        setRaceKeyword("");
                      }}
                      className="h-auto px-3 py-2.5 text-body-regular-14"
                    >
                      {race.name}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {values.bookmarkedRaces.map(race => (
                <span
                  key={race.id}
                  className="flex h-9 items-center gap-1 rounded-full border border-brand-500 bg-brand-50 pl-3.5 pr-2 text-label-semibold-13"
                >
                  {race.name}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={t("removeRace", { name: race.name })}
                    onClick={() =>
                      changeFormikField(
                        formik,
                        "bookmarkedRaces",
                        values.bookmarkedRaces.filter(r => r.id !== race.id),
                      )
                    }
                    className="size-6"
                  >
                    <X size={14} strokeWidth={2.4} />
                  </Button>
                </span>
              ))}
            </div>
            <div className="flex-1" />
            <Button
              type="submit"
              variant="neon"
              size="lg"
              className="mt-8"
              disabled={!values.runningPace || formik.isSubmitting}
            >
              {t("submit")}
            </Button>
          </>
        )}
      </form>
    </>
  );
};

export default OnboardingPage;
