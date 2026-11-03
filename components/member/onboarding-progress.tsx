import { useTranslations } from "next-intl";

const ONBOARDING_STEP_COUNT = 2;

export const OnboardingProgress = ({ step }: { step: number }) => {
  const t = useTranslations("Onboarding");
  return (
    <div className="pt-2">
      <p className="text-label-semibold-12 tabular-nums text-gray-500">
        {t("progress", { step, total: ONBOARDING_STEP_COUNT })}
      </p>
      <div className="mt-1.5 h-1 rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-gray-950"
          style={{ width: `${(step / ONBOARDING_STEP_COUNT) * 100}%` }}
        />
      </div>
    </div>
  );
};
