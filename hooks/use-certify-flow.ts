import { useCallback, useEffect, useRef, useState } from "react";

import { trackEvent } from "@/util/analytics-util";

export type CertifyStep = "select" | "record" | "card" | "decorate";

type BackGuard = () => boolean;

// 단계마다 history 에 쌓아 브라우저 뒤로가기가 이전 단계로 가게 한다.
// guard 가 false 를 돌려주면 이동하지 않고 지운 history 를 다시 쌓는다
export function useCertifyFlow() {
  const [step, setStep] = useState<CertifyStep>("select");
  const stepRef = useRef(step);
  const backGuardRef = useRef<BackGuard | null>(null);

  const changeStep = useCallback((next: CertifyStep) => {
    stepRef.current = next;
    setStep(next);
  }, []);

  useEffect(() => {
    window.history.replaceState({ certifyStep: stepRef.current }, "");

    const handlePopState = ({ state }: PopStateEvent) => {
      const target: CertifyStep | undefined = state?.certifyStep;
      if (!target) return;

      if (backGuardRef.current && !backGuardRef.current()) {
        window.history.pushState({ certifyStep: stepRef.current }, "");
        return;
      }

      changeStep(target);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [changeStep]);

  const goTo = useCallback(
    (next: CertifyStep) => {
      window.history.pushState({ certifyStep: next }, "");
      trackEvent("certify_step", { step: next });
      changeStep(next);
    },
    [changeStep],
  );

  const setBackGuard = useCallback((guard: BackGuard | null) => {
    backGuardRef.current = guard;
  }, []);

  return { step, goTo, setBackGuard };
}
