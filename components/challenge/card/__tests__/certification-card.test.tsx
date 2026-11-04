import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CertificationTemplate,
  CertificationCardRatioTypes,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { CertificationCardData } from "@/core/challenge/types";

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
});
