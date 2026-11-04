import { notFound } from "next/navigation";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CardRecordColorTypes,
  CertificationCardRatioTypes,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { STICKER_CATALOG } from "@/core/challenge/stickers";

const RATIOS = Object.values(CertificationCardRatioTypes).map(
  ({ value }) => value,
);

const TEMPLATES = Object.values(CertificationTemplateTypes).filter(
  ({ value }) => value !== "PHOTO",
);

const PREVIEW_PHOTO = "/images/mock/path-runner.jpg";

const RECORD_CASES = [1, 2, 3, 4].flatMap(style =>
  Object.values(CardRecordColorTypes).map(({ value: color }) => ({
    style,
    color,
  })),
);

const DEFAULT_RECORD_PLACEMENT = { x: 50, y: 74, scale: 1, rotation: 0 };

// 사진 카드의 스티커는 최대 10개다
const PREVIEW_STICKERS = Object.keys(STICKER_CATALOG)
  .filter((_, index) => index % 3 === 0)
  .slice(0, 8)
  .map((stickerKey, index) => ({
    stickerKey,
    x: 25 + (index % 2) * 50,
    y: 12 + Math.floor(index / 2) * 15,
    scale: 0.7,
    rotation: index % 2 ? 8 : -8,
  }));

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
          <h2 className="mt-4 text-label-medium-14">PHOTO · 기록 스타일</h2>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {RECORD_CASES.map(({ style, color }) => (
              <CertificationCard
                key={`${style}-${color}`}
                ratio={ratio}
                certification={{
                  imageUrl: PREVIEW_PHOTO,
                  card: {
                    template: "PHOTO",
                    record: { style, color, ...DEFAULT_RECORD_PLACEMENT },
                    stickers: [],
                  },
                  runDate: "2026-10-27",
                  distanceKm,
                  durationSeconds: 1788,
                }}
              />
            ))}
          </div>
          <h2 className="mt-4 text-label-medium-14">PHOTO · 스티커</h2>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <CertificationCard
              ratio={ratio}
              certification={{
                imageUrl: PREVIEW_PHOTO,
                card: {
                  template: "PHOTO",
                  record: {
                    style: 4,
                    color: "WHITE",
                    ...DEFAULT_RECORD_PLACEMENT,
                  },
                  stickers: PREVIEW_STICKERS,
                },
                runDate: "2026-10-27",
                distanceKm,
                durationSeconds: 1788,
              }}
            />
          </div>
        </section>
      ))}
      <section>
        <h1 className="text-title-bold-18">스티커 24종</h1>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {Object.entries(STICKER_CATALOG).map(([stickerKey, { src }]) => (
            <figure
              key={stickerKey}
              className="rounded-8 bg-gray-100 p-1 text-center"
            >
              <img
                src={src}
                alt={stickerKey}
                className="h-12 w-full object-contain"
              />
              <figcaption className="text-caption-regular-10">
                {stickerKey}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
};

export default CardPreviewPage;
