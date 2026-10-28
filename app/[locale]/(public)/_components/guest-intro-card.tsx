import Link from "next/link";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

export const GuestIntroCard = () => {
  const t = useTranslations("GuestIntro");
  const tCommon = useTranslations("Common");
  return (
    <section className="rounded-16 bg-gray-950 px-[18px] pb-4 pt-[18px] text-white">
      <p className="text-label-semibold-12 text-brand-500">{t("eyebrow")}</p>
      <h2 className="mt-1 text-title-bold-20">
        {t.rich("title", { br: () => <br /> })}
      </h2>
      <p className="mb-3.5 mt-1.5 text-body-regular-12 text-gray-400">
        {t("description")}
      </p>
      <Button asChild variant="neon" size="md" fontSize="16_bold">
        <Link href="/signin">{tCommon("loginAction")}</Link>
      </Button>
    </section>
  );
};
