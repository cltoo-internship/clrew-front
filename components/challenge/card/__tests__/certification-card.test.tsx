import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CardRecordColor,
  CertificationCardRatio,
  CertificationTemplate,
  CertificationCardRatioTypes,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { CardSticker, CertificationCardData } from "@/core/challenge/types";

const RATIOS = Object.values(CertificationCardRatioTypes).map(
  ({ value }) => value,
);

const CASES = Object.values(CertificationTemplateTypes)
  .filter(({ value }) => value !== "PHOTO")
  .flatMap(({ value, colorCount }) =>
    Array.from({ length: colorCount }, (_, colorIndex) => ({
      template: value,
      colorIndex,
    })),
  )
  .flatMap(card => RATIOS.map(ratio => ({ ...card, ratio })));

const createCertification = (
  template: CertificationTemplate,
  colorIndex?: number,
): CertificationCardData => ({
  card: { template, colorIndex, stickers: [] },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
});

const createPhotoCertification = (
  stickers: CardSticker[] = [],
  style = 4,
  color: CardRecordColor = "WHITE",
): CertificationCardData => ({
  imageUrl: "/photo.jpg",
  card: {
    template: "PHOTO",
    record: { style, color, x: 50, y: 74, scale: 1, rotation: 0 },
    stickers,
  },
  runDate: "2026-10-27",
  distanceKm: 5.2,
  durationSeconds: 1788,
});

const renderPhotoCard = (
  certification: CertificationCardData,
  ratio: CertificationCardRatio = "STORY",
) =>
  render(<CertificationCard certification={certification} ratio={ratio} />)
    .container;

describe("CertificationCard", () => {
  it.each(CASES)(
    "$template $colorIndex번 $ratio 에 거리, 시간, 페이스가 나온다",
    ({ template, colorIndex, ratio }) => {
      const { container } = render(
        <CertificationCard
          certification={createCertification(template, colorIndex)}
          ratio={ratio}
        />,
      );

      expect(container.textContent).toContain("5.20");
      expect(container.textContent).toContain("00:29:48");
      expect(container.textContent).toContain(`5'44"`);
    },
  );

  it.each([99, -1, 0.5, null, undefined])(
    "colorIndex 가 %s 이면 0번 색으로 그린다",
    colorIndex => {
      const { container: actual } = render(
        <CertificationCard
          certification={createCertification("LIGHTNING", colorIndex)}
          ratio="STORY"
        />,
      );
      const { container: firstColor } = render(
        <CertificationCard
          certification={createCertification("LIGHTNING", 0)}
          ratio="STORY"
        />,
      );

      expect(actual.innerHTML).toBe(firstColor.innerHTML);
    },
  );

  it.each(
    [1, 2, 3, 4].flatMap(style =>
      (["BLACK", "WHITE"] as const).map(color => ({ style, color })),
    ),
  )(
    "사진 카드의 기록 스타일 $style $color 에 거리와 페이스가 나온다",
    ({ style, color }) => {
      const container = renderPhotoCard(
        createPhotoCertification([], style, color),
      );

      expect(container.textContent).toContain("5.20");
      expect(container.textContent).toContain(`5'44"`);
    },
  );

  it("모르는 stickerKey 는 건너뛰고 나머지를 그린다", () => {
    const placement = { x: 50, y: 50, scale: 1, rotation: 0 };
    const container = renderPhotoCard(
      createPhotoCertification([
        { stickerKey: "UNKNOWN", ...placement },
        { stickerKey: "toString", ...placement },
        { stickerKey: "PROUD_1", ...placement },
      ]),
    );

    expect(container.querySelectorAll('img[src*="/stickers/"]')).toHaveLength(
      1,
    );
  });

  it("스티커를 저장된 위치, 크기, 각도로 그린다", () => {
    const container = renderPhotoCard(
      createPhotoCertification([
        { stickerKey: "PROUD_1", x: 30, y: 40, scale: 1.5, rotation: 15 },
      ]),
    );
    const sticker = container.querySelector<HTMLElement>(
      'img[src*="/stickers/"]',
    );

    expect(sticker.style.left).toBe("30%");
    expect(sticker.style.top).toBe("40%");
    expect(sticker.style.transform).toContain("rotate(15deg)");
    expect(sticker.style.transform).toContain("scale(1.5)");
  });

  it("4:5 사진 카드는 9:16 무대의 가운데만 보여 준다", () => {
    const feed = renderPhotoCard(createPhotoCertification(), "FEED");
    const story = renderPhotoCard(createPhotoCertification(), "STORY");
    const stage = feed.querySelector('[class*="top-[-21.11%]"]');

    expect(stage.querySelector('img[src="/photo.jpg"]')).not.toBeNull();
    expect(story.querySelector('[class*="top-[-21.11%]"]')).toBeNull();
  });

  it("Together, CLRUNNERS! 는 무대 밖에 있어 4:5 에서도 잘리지 않는다", () => {
    const container = renderPhotoCard(createPhotoCertification(), "FEED");
    const stage = container.querySelector('[class*="top-[-21.11%]"]');

    expect(container.textContent).toContain("Together, CLRUNNERS!");
    expect(stage.textContent).not.toContain("Together, CLRUNNERS!");
  });
});
