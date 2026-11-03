import { useFormik } from "formik";
import { useRouter } from "next/navigation";

import { OnboardingFormValues } from "@/core/member/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { MemberAgent } from "@/lib/agent/wrapper/member/member-agent";
import { handleApiErrorToast } from "@/util/error-utils";
import { getSafeRedirect } from "@/util/redirect-util";

// 모든 항목이 선택이라 검증 없이 저장한다
export function useSaveOnboarding(redirect: string | null) {
  const router = useRouter();
  const { reloadMyProfile } = useMyProfile();

  return useFormik<OnboardingFormValues>({
    initialValues: {
      interestKeywords: [],
      runningPace: null,
      interestRaces: [],
    },
    onSubmit: async ({ interestKeywords, runningPace, interestRaces }) => {
      try {
        const response = await MemberAgent.saveOnboarding({
          interestKeywords,
          runningPace: runningPace ?? undefined,
          interestRaceIds: interestRaces.map(race => race.id),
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
    },
  });
}
