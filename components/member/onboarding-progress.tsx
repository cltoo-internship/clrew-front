import { useTranslations } from "next-intl";

const ONBOARDING_STEP_COUNT = 2;

export const OnboardingProgress = ({ step }: { step: number }) => {
  const t = useTranslations("Onboarding");
  return (
    <div>
      <p className="text-[12px] font-bold leading-[1.5] tabular-nums text-gray-500">
        {t("progress", { step, total: ONBOARDING_STEP_COUNT })}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-[2px] bg-gray-100">
        <div
          className="h-full bg-gray-950"
          style={{ width: `${(step / ONBOARDING_STEP_COUNT) * 100}%` }}
        />
      </div>
    </div>
  );
};
