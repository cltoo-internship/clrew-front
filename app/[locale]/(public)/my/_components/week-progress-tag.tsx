import { useTranslations } from "next-intl";

import { Tag } from "@/components/ui/tag";
import { MyCertificationWeek } from "@/core/challenge/types";

interface WeekProgressTagProps {
  week: Pick<
    MyCertificationWeek,
    "weekAchievedByMe" | "myCertificationCount" | "requiredCount"
  >;
}

// 주차 인증 n/3. 달성한 주차는 라임 배경에 '달성' 을 붙인다 (M1 · M1-2-1)
export const WeekProgressTag = ({ week }: WeekProgressTagProps) => {
  const t = useTranslations("MyChallenge");
  return (
    <Tag
      tone={week.weekAchievedByMe ? "neon" : "muted"}
      size="pill"
      className="shrink-0 tabular-nums"
    >
      {t(week.weekAchievedByMe ? "weekAchieved" : "weekProgress", {
        count: week.myCertificationCount,
        goal: week.requiredCount,
      })}
    </Tag>
  );
};
