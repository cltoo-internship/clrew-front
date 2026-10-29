import { Search } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";

export const RaceSearchLink = () => {
  const t = useTranslations("RaceSearch");
  return (
    <Link
      href="/races/search"
      className="flex h-11 items-center gap-2 rounded-8 bg-gray-25 px-3.5 text-gray-400"
    >
      <Search size={18} />
      <span className="text-body-regular-14">{t("placeholder")}</span>
    </Link>
  );
};
