import { notFound } from "next/navigation";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CertificationCardRatioTypes,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";

const RATIOS = Object.values(CertificationCardRatioTypes).map(
  ({ value }) => value,
);

const TEMPLATES = Object.values(CertificationTemplateTypes).filter(
  ({ value }) => value !== "PHOTO",
);

interface CardPreviewPageProps {
  searchParams: { distanceKm?: string };
}

// 시안과 나란히 비교하는 개발용 화면. 운영에서는 열리지 않는다. ?distanceKm=42.2 로 긴 거리를 볼 수 있다
const CardPreviewPage = ({ searchParams }: CardPreviewPageProps) => {
  if (process.env.NODE_ENV === "production") notFound();

  const distanceKm = Number(searchParams.distanceKm) || 5.2;

  return (
    <main className="grid gap-8 p-4">
      {RATIOS.map(ratio => (
        <section key={ratio}>
          <h1 className="text-title-bold-18">{ratio}</h1>
          {TEMPLATES.map(({ value: template, colorCount }) => (
            <div key={template} className="mt-4">
              <h2 className="text-label-medium-14">{template}</h2>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {Array.from({ length: colorCount }, (_, colorIndex) => (
                  <CertificationCard
                    key={colorIndex}
                    ratio={ratio}
                    certification={{
                      card: { template, colorIndex, stickers: [] },
                      runDate: "2026-10-27",
                      distanceKm,
                      durationSeconds: 1788,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
};

export default CardPreviewPage;
