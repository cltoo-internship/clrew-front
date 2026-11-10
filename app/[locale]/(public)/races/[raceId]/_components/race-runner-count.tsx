import { useTranslations } from "next-intl";

interface RaceRunnerCountProps {
  bookmarkedCount: number;
  // 챌린지 인증 인원. 끝난 대회는 최종 누적 값이다
  certifiedCount: number;
  ended: boolean;
}

export const RaceRunnerCount = ({
  bookmarkedCount,
  certifiedCount,
  ended,
}: RaceRunnerCountProps) => {
  const t = useTranslations("RaceRunnerCount");

  return (
    <p className="flex flex-wrap gap-x-1 text-body-regular-12 tabular-nums text-gray-500">
      <span>
        {t(ended ? "certifiedEnded" : "certifiedOngoing", {
          count: certifiedCount,
        })}
      </span>
      <span aria-hidden="true">·</span>
      <span>{t("bookmarkedMemberCount", { count: bookmarkedCount })}</span>
    </p>
  );
};
