import { ChevronRight, X } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { BETA_FEEDBACK_FORM_URL } from "@/constants/links";
import { useBetaFeedbackBanner } from "@/hooks/use-beta-feedback-banner";

// H1-β 홈 맨 위 베타 피드백 배너 (1067:210). [의견 남기기]는 구글폼을 새 탭으로 연다.
// 아래 여백(-mb-1)은 배너와 캐러셀 제목 사이를 시안의 20px 로 맞춘다 (캐러셀 자체 위 여백이 24px)
export const BetaFeedbackBanner = () => {
  const t = useTranslations("BetaFeedbackBanner");
  const tCommon = useTranslations("Common");
  const { isVisible, dismiss } = useBetaFeedbackBanner();

  if (!isVisible) return null;

  return (
    <aside className="mx-5 -mb-1 mt-4 flex items-center gap-1 rounded-[14px] bg-gray-950 py-[13px] pl-3.5 pr-[5px]">
      {/* 제목은 360px 폭까지 한 줄에 들어가도록 글자를 조금 줄이고, 그보다 좁으면 자르지 않고 줄을 바꾼다 */}
      <div className="min-w-0 flex-1 leading-[1.4]">
        <p className="text-[clamp(12px,3.4vw,13px)] font-bold tracking-[-0.01em] text-white">
          {t("title")}
        </p>
        <p className="mt-px text-[11px] text-[#a8a8a8]">{t("description")}</p>
      </div>
      <Button
        asChild
        variant="neon"
        size={null}
        fontSize={null}
        className="shrink-0 gap-0.5 rounded-full py-1.5 pl-3 pr-2 text-[12px] font-bold leading-[1.4]"
      >
        <a
          href={BETA_FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("action")}
          <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" />
        </a>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        fontSize={null}
        aria-label={tCommon("close")}
        onClick={dismiss}
        className="size-7 shrink-0 text-[#8a8a8a]"
      >
        <X size={14} strokeWidth={2} />
      </Button>
    </aside>
  );
};
