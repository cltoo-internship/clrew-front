import { useCallback, useEffect } from "react";

import { useRouter } from "next/navigation";

const INTRO_SEEN_STORAGE_KEY = "clrew:intro-seen";

export const isIntroSeen = () =>
  window.localStorage.getItem(INTRO_SEEN_STORAGE_KEY) === "true";

export const useMarkIntroSeen = () =>
  useCallback(() => {
    window.localStorage.setItem(INTRO_SEEN_STORAGE_KEY, "true");
  }, []);

// 앱을 처음 연 사람은 홈 대신 O1~O4 소개 화면으로 보낸다 (이 브라우저에서 한 번만)
export const useRedirectToIntroOnFirstVisit = () => {
  const router = useRouter();

  useEffect(() => {
    if (!isIntroSeen()) {
      router.replace("/intro");
    }
  }, [router]);
};
