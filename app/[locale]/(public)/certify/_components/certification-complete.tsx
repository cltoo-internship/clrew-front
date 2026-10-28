import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import {
  CertificationCard,
  CertificationCardData,
} from "@/components/challenge/certification-card";
import { BottomActionBar } from "@/components/layout/bottom-action-bar";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";

interface CertificationCompleteProps {
  raceId: number;
  certificationOrder: number;
  card: CertificationCardData;
}

export const CertificationComplete = ({
  raceId,
  certificationOrder,
  card,
}: CertificationCompleteProps) => {
  const t = useTranslations("CertificationComplete");
  const router = useRouter();

  return (
    <>
      <NavBar left="close" />
      <main className="flex-1 px-5">
        <p className="text-label-semibold-12 text-gray-500">{t("eyebrow")}</p>
        <h2 className="mt-1 text-title-bold-22 tabular-nums">
          {t.rich("title", {
            raceShortName: card.raceShortName,
            order: certificationOrder,
            br: () => <br />,
            highlight: chunks => (
              <span className="-ml-0.5 mr-0.5 mt-0.5 inline-block rounded-6 bg-brand-500 px-1.5">
                {chunks}
              </span>
            ),
          })}
        </h2>
        <div className="mx-auto mt-7 w-[252px]">
          <CertificationCard certification={card} />
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 pb-5 text-body-regular-12 text-gray-500">
          <Bookmark size={14} />
          {t("savedNote")}
        </p>
      </main>
      <BottomActionBar className="border-t-0">
        <Button
          variant="ink"
          size="lg"
          onClick={() => router.replace(`/races/${raceId}?tab=run`)}
        >
          {t("viewHistory")}
        </Button>
      </BottomActionBar>
    </>
  );
};
