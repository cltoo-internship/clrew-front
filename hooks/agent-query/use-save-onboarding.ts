import { useFormik } from "formik";
import { useRouter } from "next/navigation";

import { OnboardingFormValues } from "@/core/member/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { useSaveGuestOnboarding } from "@/hooks/use-guest-onboarding";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

// 모든 항목이 선택이라 검증 없이 저장한다. 페이스를 건너뛰면 키워드만 저장한다.
// 회원은 서버에, 비로그인은 이 브라우저에 저장한다.
export function useSaveOnboarding(redirect: string | null) {
  const router = useRouter();
  const { isLoggedIn, reloadMyProfile } = useMyProfile();
  const saveGuestOnboarding = useSaveGuestOnboarding();

  const leaveOnboarding = () => router.replace(getSafeRedirect(redirect));

  const saveOnboarding = async ({
    interestKeywords,
    runningPace,
  }: OnboardingFormValues) => {
    if (!isLoggedIn) {
      saveGuestOnboarding({ interestKeywords, runningPace });
      leaveOnboarding();
      return;
    }

    try {
      const response = await MemberAgent.saveOnboarding({
        interestKeywords,
        runningPace: runningPace ?? undefined,
      });

      if (response.statusFlag) {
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
    leaveOnboardingWithoutSaving: leaveOnboarding,
    saveOnboardingWithoutRunningPace,
  };
}
