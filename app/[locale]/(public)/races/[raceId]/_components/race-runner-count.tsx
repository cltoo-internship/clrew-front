import { useTranslations } from "next-intl";

export const RaceRunnerCount = ({ count }: { count: number }) => {
  const t = useTranslations("RaceRunnerCount");

  return (
    <p className="text-body-regular-12 tabular-nums text-gray-500">
      {t("bookmarkedMemberCount", { count })}
    </p>
  );
};
