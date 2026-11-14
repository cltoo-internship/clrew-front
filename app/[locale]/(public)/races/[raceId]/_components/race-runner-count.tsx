import { useTranslations } from "next-intl";

import { AvatarStack } from "@/components/ui/avatar-stack";
import { RaceCertifiedMember } from "@/core/race/types";

interface RaceRunnerCountProps {
  bookmarkedCount: number;
  // 챌린지 인증 인원. 끝난 대회는 최종 누적 값이다
  certifiedCount: number;
  // 최근 인증 순 최대 3명. 옆 문구가 인원을 전하므로 겹친 프로필만 그린다
  certifiedMembers: RaceCertifiedMember[];
  ended: boolean;
}

export const RaceRunnerCount = ({
  bookmarkedCount,
  certifiedCount,
  certifiedMembers,
  ended,
}: RaceRunnerCountProps) => {
  const t = useTranslations("RaceRunnerCount");

  return (
    <div className="flex items-center gap-2 py-2.5">
      <AvatarStack members={certifiedMembers} max={3} size="lg" />
      <p className="min-w-0 tabular-nums text-gray-700">
        <span className="text-label-medium-14 text-gray-800">
          {t(ended ? "certifiedEnded" : "certifiedOngoing", {
            count: certifiedCount,
          })}
        </span>{" "}
        <span className="whitespace-nowrap text-body-regular-12">
          <span aria-hidden="true">· </span>
          <span>{t("bookmarkedMemberCount", { count: bookmarkedCount })}</span>
        </span>
      </p>
    </div>
  );
};
