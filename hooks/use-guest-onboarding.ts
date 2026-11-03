import { useCallback } from "react";

import { OnboardingFormValues } from "@/core/member/types";
import { safeParse } from "@/util/localstorage/localstorage-util";

const GUEST_ONBOARDING_STORAGE_KEY = "clrew:guest-onboarding";

// 비로그인으로 고른 맞춤 대회 찾기 값은 이 브라우저에만 저장한다 (회원 계정 연결은 정책 미정)
export const getGuestOnboarding = () =>
  safeParse<OnboardingFormValues>(
    window.localStorage.getItem(GUEST_ONBOARDING_STORAGE_KEY),
  );

export const useSaveGuestOnboarding = () =>
  useCallback((values: OnboardingFormValues) => {
    window.localStorage.setItem(
      GUEST_ONBOARDING_STORAGE_KEY,
      JSON.stringify(values),
    );
  }, []);
