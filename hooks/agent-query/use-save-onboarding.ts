import { useFormik } from "formik";
import { useRouter } from "next/navigation";

import { RunningKeyword } from "@/core/member/enums";
import { OnboardingFormValues } from "@/core/member/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useSaveGuestOnboarding } from "@/hooks/use-guest-onboarding";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { trackEvent } from "@/util/analytics-util";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

// 모든 항목이 선택이라 검증 없이 저장한다. 페이스를 건너뛰면 키워드만 저장한다.
// 회원은 서버에, 비로그인은 이 브라우저에 저장한다.
export function useSaveOnboarding(redirect: string | null) {
  const router = useRouter();
  const { isLoggedIn, reloadMyProfile } = useMyProfile();
  const saveGuestOnboarding = useSaveGuestOnboarding();

  const leaveOnboarding = () => router.replace(getSafeRedirect(redirect));

  const skipOnboarding = () => {
    trackEvent("onboarding_skip", {});
    trackEvent("personalization_skip", { step: "S3" });
    leaveOnboarding();
  };

  const completeKeywordStep = (interestKeywords: RunningKeyword[]) =>
    trackEvent("personalization_complete", {
      step: "S3",
      keywords: interestKeywords.join(","),
      pace: "",
    });

  // 러닝 수준(S4)을 건너뛰면 키워드만 저장하고 S4 건너뛰기로 남긴다
  const trackPaceStep = ({
    interestKeywords,
    runningPace,
  }: OnboardingFormValues) =>
    runningPace === null
      ? trackEvent("personalization_skip", { step: "S4" })
      : trackEvent("personalization_complete", {
          step: "S4",
          keywords: interestKeywords.join(","),
          pace: runningPace,
        });

  const saveOnboarding = async (values: OnboardingFormValues) => {
    const { interestKeywords, runningPace } = values;
    if (!isLoggedIn) {
      saveGuestOnboarding({ interestKeywords, runningPace });
      trackEvent("onboarding_complete", { has_pace: runningPace !== null });
      trackPaceStep(values);
      leaveOnboarding();
      return;
    }

    try {
      const response = await MemberAgent.saveOnboarding({
        interestKeywords,
        runningPace: runningPace ?? undefined,
      });

      if (response.statusFlag) {
        trackEvent("onboarding_complete", { has_pace: runningPace !== null });
        trackPaceStep(values);
        await reloadMyProfile();
        leaveOnboarding();
      }

      if (response.error) {
        handleApiErrorToast(response.error);
      }
    } catch (error) {
      handleApiErrorToast(error);
    }
  };

  const formik = useFormik<OnboardingFormValues>({
    initialValues: {
      interestKeywords: [],
      runningPace: null,
    },
    onSubmit: saveOnboarding,
  });

  const saveOnboardingWithoutRunningPace = async () => {
    formik.setSubmitting(true);
    await saveOnboarding({ ...formik.values, runningPace: null });
    formik.setSubmitting(false);
  };

  return {
    formik,
    leaveOnboardingWithoutSaving: skipOnboarding,
    completeKeywordStep,
    saveOnboardingWithoutRunningPace,
  };
}
