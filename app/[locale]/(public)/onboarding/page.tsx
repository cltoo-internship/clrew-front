"use client";

import { useState } from "react";

import { Plane } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { OnboardingProgress } from "@/components/member/onboarding-progress";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import {
  RUN_TRIP_KEYWORDS,
  RunningKeyword,
  RunningKeywordGroup,
  RunningKeywordGroups,
  RunningPaceTypes,
} from "@/core/member/enums";
import { useSaveOnboarding } from "@/hooks/agent-query/use-save-onboarding";
import { changeFormikField } from "@/util/formik-util";
import { cn } from "@/util/other-utils";

const KEYWORD_GROUPS = Object.keys(
  RunningKeywordGroups,
) as RunningKeywordGroup[];
// 그룹별 튜플을 그대로 map 하면 keyword 가 any 가 되므로 타입을 넓혀 둔다
const KEYWORDS_BY_GROUP: Record<
  RunningKeywordGroup,
  readonly RunningKeyword[]
> = RunningKeywordGroups;
const PACES = Object.values(RunningPaceTypes).map(p => p.value);
// 제출 버튼이 form 밖 하단 바에 있어 form 속성으로 연결한다
const ONBOARDING_FORM_ID = "onboarding-form";

const OnboardingPage = () => {
  const t = useTranslations("Onboarding");
  const tEnums = useTranslations("Enums");
  const {
    formik,
    leaveOnboardingWithoutSaving,
    completeKeywordStep,
    saveOnboardingWithoutRunningPace,
  } = useSaveOnboarding(useSearchParams().get("redirect"));
  const [step, setStep] = useState<1 | 2>(1);
  const { values } = formik;

  const toggleKeyword = (keyword: RunningKeyword) =>
    changeFormikField(
      formik,
      "interestKeywords",
      values.interestKeywords.includes(keyword)
        ? values.interestKeywords.filter(k => k !== keyword)
        : [...values.interestKeywords, keyword],
    );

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
        id={ONBOARDING_FORM_ID}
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
            {KEYWORD_GROUPS.map(group => (
              <section key={group} className="mt-5">
                <h3 className="text-title-semibold-14">
                  {t(`keywordGroup.${group}`)}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {KEYWORDS_BY_GROUP[group].map(keyword => (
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
              </section>
            ))}
            {values.interestKeywords.some(k =>
              RUN_TRIP_KEYWORDS.includes(k),
            ) && (
              <p className="mt-4 flex gap-2 rounded-8 bg-gray-25 px-3 py-2.5 text-body-regular-12 text-gray-600">
                <Plane size={14} className="mt-0.5 shrink-0" />
                {t("travelNotice")}
              </p>
            )}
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
          </>
        )}
      </form>

      <BottomActionBar className="border-t-0">
        {/* key 로 두 버튼을 다른 DOM 으로 둔다. 같은 버튼을 재사용하면 다음을 누른 클릭의 기본 동작 시점에 이미 submit 이라 form 이 제출된다 */}
        {step === 1 ? (
          <Button
            key="next"
            type="button"
            variant="ink"
            size="cta"
            disabled={values.interestKeywords.length === 0}
            onClick={() => {
              completeKeywordStep(values.interestKeywords);
              setStep(2);
            }}
          >
            {t("next")}
          </Button>
        ) : (
          <Button
            key="submit"
            type="submit"
            form={ONBOARDING_FORM_ID}
            variant="neon"
            size="cta"
            disabled={!values.runningPace || formik.isSubmitting}
          >
            {t("submit")}
          </Button>
        )}
      </BottomActionBar>
    </>
  );
};

export default OnboardingPage;
