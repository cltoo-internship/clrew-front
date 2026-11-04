import { useState } from "react";

import { Check, ChevronRight, Minus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { CertificationCard } from "@/components/challenge/certification-card";
import { CertificationShareSheet } from "@/components/challenge/certification-share-sheet";
import { NavBar } from "@/components/layout/nav-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import {
  CertificationCardData,
  CreateCertificationResponse,
} from "@/core/challenge/legacy-types";
import {
  formatDistance,
  formatDuration,
  formatPace,
  formatRemainingDistance,
} from "@/core/challenge/utils";

interface CertificationCompletionProps {
  result: CreateCertificationResponse;
  cardData: CertificationCardData;
}

export const CertificationCompletion = ({
  result,
  cardData,
}: CertificationCompletionProps) => {
  const t = useTranslations("CertificationCompletion");
  const router = useRouter();
  const { distanceKm, durationSeconds, missionDistanceKm } = cardData;
  const [isShareSheetOpen, setIsShareSheetOpen] = useState(false);

  return (
    <>
      <NavBar left="close" onBack={() => router.replace("/")} />
      <main className="flex-1 px-5 pb-6 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-500 text-gray-950">
          <Check size={28} strokeWidth={3} />
        </span>
        <h2 className="mt-3 text-title-bold-22">
          {t(result.succeeded ? "succeededTitle" : "savedTitle")}
        </h2>
        <p className="mt-1 text-body-regular-14 text-gray-500">
          {t(result.succeeded ? "succeededDescription" : "savedDescription")}
        </p>

        {result.succeeded ? (
          <>
            <div className="mx-auto mt-5 w-1/2">
              <CertificationCard certification={cardData} />
            </div>
            <h3 className="mt-6 text-left text-title-bold-16">
              {t("successListTitle")}
            </h3>
            <ul className="mt-2 text-left">
              {result.races.map(race => (
                <li key={race.raceId}>
                  <Link
                    href={`/races/${race.raceId}?tab=run`}
                    className="flex items-center gap-2 py-2.5"
                  >
                    <Check
                      size={16}
                      strokeWidth={3}
                      className="text-green-600"
                    />
                    <span className="flex-1 truncate text-label-medium-14">
                      {race.name}
                    </span>
                    <span className="flex items-center text-body-regular-12 text-gray-500">
                      {t("view")} <ChevronRight size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Card asChild className="mt-5 text-left">
            <section>
              <h3 className="text-title-bold-16">{t("shortfallTitle")}</h3>
              <Tag className="mt-2 bg-red-50 text-red-600">
                {t("shortfall", {
                  distanceKm: formatRemainingDistance(
                    distanceKm,
                    missionDistanceKm,
                  ),
                })}
              </Tag>
              <ul className="mt-3">
                {result.races.map(race => (
                  <li
                    key={race.raceId}
                    className="flex items-center gap-2 rounded-8 bg-white px-3 py-2.5 text-label-medium-14"
                  >
                    <Minus size={16} className="text-gray-400" /> {race.name}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-body-regular-12 text-gray-600">
                {t("shortfallDescription", {
                  distanceKm: formatRemainingDistance(
                    distanceKm,
                    missionDistanceKm,
                  ),
                })}
              </p>
              <Card asChild tone="brand" radius="12" padding="sm">
                <div className="mt-3 flex items-baseline justify-between tabular-nums">
                  <span className="text-title-bold-18">
                    {formatDistance(distanceKm)} km
                  </span>
                  <span className="text-body-regular-12">
                    {formatDuration(durationSeconds)} ·{" "}
                    {formatPace(distanceKm, durationSeconds)}/km
                  </span>
                </div>
              </Card>
            </section>
          </Card>
        )}
      </main>

      <div className="sticky bottom-0 grid gap-2 bg-white px-5 pb-safe pt-3">
        {result.succeeded ? (
          <>
            <Button
              variant="ink"
              size="lg"
              onClick={() =>
                router.replace(`/races/${result.races[0].raceId}?tab=run`)
              }
            >
              {t("viewHistory")}
            </Button>
            <Button
              variant="line"
              size="lg"
              onClick={() => setIsShareSheetOpen(true)}
            >
              {t("shareCard")}
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ink"
              size="lg"
              onClick={() => router.replace("/my")}
            >
              {t("viewMy")}
            </Button>
            <Button
              variant="line"
              size="lg"
              onClick={() => router.replace("/")}
            >
              {t("confirm")}
            </Button>
          </>
        )}
      </div>
      <CertificationShareSheet
        open={isShareSheetOpen}
        onOpenChange={setIsShareSheetOpen}
        certification={cardData}
      />
    </>
  );
};
