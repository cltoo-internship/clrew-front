import { useCallback, useEffect, useState } from "react";

const BETA_FEEDBACK_BANNER_DISMISSED_STORAGE_KEY =
  "clrew:beta-feedback-banner-dismissed";

// 홈 베타 피드백 배너(H1-β)를 닫으면 이 브라우저에서는 다시 띄우지 않는다.
// localStorage 는 화면이 뜬 뒤에만 읽을 수 있어서 읽기 전에는 숨겨 둔다 (닫은 사람에게 잠깐 보였다 사라지지 않게)
export const useBetaFeedbackBanner = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(
      window.localStorage.getItem(
        BETA_FEEDBACK_BANNER_DISMISSED_STORAGE_KEY,
      ) !== "true",
    );
  }, []);

  const dismiss = useCallback(() => {
    window.localStorage.setItem(
      BETA_FEEDBACK_BANNER_DISMISSED_STORAGE_KEY,
      "true",
    );
    setIsVisible(false);
  }, []);

  return { isVisible, dismiss };
};
