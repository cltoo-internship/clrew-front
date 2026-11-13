import { useState } from "react";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ChallengeSummary } from "@/core/challenge/types";
import { getCertifyButtonState } from "@/core/challenge/utils";
import { LoginPromptTrigger, trackEvent } from "@/util/analytics-util";

interface ChallengeCertifyFabProps {
  challenge: ChallengeSummary;
  // 비로그인이면 로그인 안내(V0)를 띄우고, 로그인돼 있으면 action 을 실행한다
  requireLogin: (action?: () => void, trigger?: LoginPromptTrigger) => void;
}

// 함께 달려요 탭 오른쪽 아래 고정 버튼(704:1507).
// 인증 가능하면 인증하러 가고, 오늘 이미 인증했으면 E4-2 모달을 띄워 내 인증카드로 보낸다.
// 이번 주 성공·대회 당일만·시작 전은 문구만 바꿔 비활성으로, 인증이 마감되면 그리지 않는다
export const ChallengeCertifyFab = ({
  challenge,
  requireLogin,
}: ChallengeCertifyFabProps) => {
  const t = useTranslations("ChallengeRun");
  const router = useRouter();
  const [isCertifiedTodayOpen, setIsCertifiedTodayOpen] = useState(false);
  const state = getCertifyButtonState(challenge);
  const todayCertificationId = challenge.currentWeek?.todayCertificationId;

  if (state === "CLOSED") return null;

  const enabled = state === "CERTIFIABLE" || state === "CERTIFIED_TODAY";

  const certify = () => {
    if (state === "CERTIFIED_TODAY") {
      setIsCertifiedTodayOpen(true);
      trackEvent("certify_duplicate_blocked", {
        source: "E4-2",
        event_id: challenge.raceId,
      });
      return;
    }
    requireLogin(() => {
      trackEvent("certify_entry", { source: "E4", event_id: challenge.raceId });
      router.push(`/certify?raceId=${challenge.raceId}`);
    }, "certify");
  };

  return (
    <>
      <Button
        variant="ink"
        size={null}
        fontSize={null}
        disabled={!enabled}
        onClick={certify}
        className="gap-2 rounded-full bg-[#0b0b0b] py-3.5 pl-[18px] pr-5 text-[15px] font-bold shadow-[0_6px_16px_0_rgba(0,0,0,0.22)] hover:bg-gray-800 disabled:bg-gray-300 disabled:text-white"
      >
        {enabled && <Icons.cardBolt className="w-[13.58px] text-brand-500" />}
        {t(`certifyFab.${state}`)}
      </Button>

      <ConfirmDialog
        open={isCertifiedTodayOpen}
        onOpenChange={setIsCertifiedTodayOpen}
        title={t("certifiedTodayTitle")}
        cancelLabel={t("certifiedTodayCancel")}
        // 오늘 올린 내 인증카드 상세(M1-2-2)로 보낸다. 응답에 todayCertificationId 가 없으면(백엔드 배포 전) [확인] 으로 닫기만 한다
        confirmLabel={t(
          todayCertificationId
            ? "certifiedTodayViewCard"
            : "certifiedTodayConfirm",
        )}
        onConfirm={() => {
          setIsCertifiedTodayOpen(false);
          if (todayCertificationId) {
            router.push(`/my/certifications/${todayCertificationId}`);
          }
        }}
      >
        <p className="whitespace-pre-line text-center">
          {t("certifiedTodayDescription")}
        </p>
      </ConfirmDialog>
    </>
  );
};
