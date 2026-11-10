import { useEffect, useMemo, useState } from "react";

import { OnboardingFormValues } from "@/core/member/types";
import { useMyProfile } from "@/hooks/agent-query/use-my-profile";
import { getGuestOnboarding } from "@/hooks/use-guest-onboarding";

// 맞춤 추천 기준. 회원은 계정에 저장된 값, 비회원은 이 브라우저에 저장한 맞춤 대회 찾기 값을 쓴다
export const useInterestPreference = () => {
  const { myProfile, isLoaded } = useMyProfile();
  const [guestOnboarding, setGuestOnboarding] =
    useState<OnboardingFormValues | null>(null);

  useEffect(() => {
    setGuestOnboarding(getGuestOnboarding());
  }, []);

  const source = myProfile ?? guestOnboarding;
  const keywordsKey = source?.interestKeywords.join(",") ?? "";
  const runningPace = source?.runningPace ?? undefined;

  return useMemo(
    () => ({
      isReady: isLoaded,
      interestKeywords: keywordsKey
        ? (keywordsKey.split(",") as OnboardingFormValues["interestKeywords"])
        : undefined,
      runningPace,
    }),
    [isLoaded, keywordsKey, runningPace],
  );
};
