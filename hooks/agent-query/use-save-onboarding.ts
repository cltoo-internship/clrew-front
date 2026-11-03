import { useFormik } from "formik";
import { useRouter } from "next/navigation";

import { OnboardingFormValues } from "@/core/member/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

// 모든 항목이 선택이라 검증 없이 저장한다. 페이스를 건너뛰면 키워드 · 관심 대회만 저장한다
export function useSaveOnboarding(redirect: string | null) {
  const router = useRouter();
  const { reloadMyProfile } = useMyProfile();

  const saveOnboarding = async ({
    interestKeywords,
    runningPace,
    bookmarkedRaces,
  }: OnboardingFormValues) => {
    try {
      const response = await MemberAgent.saveOnboarding({
        interestKeywords,
        runningPace: runningPace ?? undefined,
        bookmarkedRaceIds: bookmarkedRaces.map(race => race.id),
      });

      if (response.statusFlag) {
        await reloadMyProfile();
        router.replace(getSafeRedirect(redirect));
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
      bookmarkedRaces: [],
    },
    onSubmit: saveOnboarding,
  });

  const leaveOnboardingWithoutSaving = () =>
    router.replace(getSafeRedirect(redirect));

  const saveOnboardingWithoutRunningPace = async () => {
    formik.setSubmitting(true);
    await saveOnboarding({ ...formik.values, runningPace: null });
    formik.setSubmitting(false);
  };

  return {
    formik,
    leaveOnboardingWithoutSaving,
    saveOnboardingWithoutRunningPace,
  };
}
