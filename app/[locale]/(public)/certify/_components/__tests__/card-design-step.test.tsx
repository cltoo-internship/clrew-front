import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useFormik } from "formik";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CardDesignStep } from "@/app/[locale]/(public)/certify/_components/card-design-step";
import {
  CertificationFormValues,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: vi.fn() }));

const Harness = () => {
  const formik = useFormik<CertificationFormValues>({
    initialValues: {
      raceIds: [1],
      distanceKm: "5.20",
      duration: "00:29:48",
      image: null,
      draft: {
        template: "CHARACTER_COLOR",
        colorIndex: 0,
        record: DEFAULT_CARD_RECORD,
        stickers: [],
      },
    },
    onSubmit: () => {},
  });

  return (
    <>
      <CardDesignStep
        formik={formik}
        imageUrl={null}
        hasFailed={false}
        onDecorate={vi.fn()}
        onSubmit={vi.fn()}
      />
      <output data-testid="draft">
        {`${formik.values.draft.template}:${formik.values.draft.colorIndex}`}
      </output>
    </>
  );
};

const SLIDE_WIDTH = 300;

const swipeToColor = (container: HTMLElement, colorIndex: number) => {
  const carousel = container.querySelector<HTMLElement>(".snap-x");
  if (!carousel) throw new Error("carousel not found");
  Object.defineProperty(carousel, "clientWidth", { value: SLIDE_WIDTH });
  carousel.scrollLeft = SLIDE_WIDTH * colorIndex;
  fireEvent.scroll(carousel);
};

const draftText = () => screen.getByTestId("draft").textContent;

describe("CardDesignStep", () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  afterEach(cleanup);

  it("템플릿 타일은 내 사진, 기본, 캐릭터1, 캐릭터2, 캐릭터 컬러 순서다", () => {
    render(<Harness />);

    // 내 사진 타일은 파일 입력의 aria-label, 템플릿 타일은 아래 라벨 글자로 읽는다
    const tiles = Array.from(
      screen.getByRole("radiogroup").children,
      tile =>
        tile.querySelector("input[type=file]")?.getAttribute("aria-label") ??
        tile.lastElementChild?.textContent,
    );

    expect(tiles).toEqual([
      "photoTile",
      "BASIC",
      "CHARACTER_1",
      "CHARACTER_2",
      "CHARACTER_COLOR",
    ]);
  });

  it("고른 템플릿을 다시 눌러도 넘겨 둔 색이 그대로다", () => {
    const { container } = render(<Harness />);

    swipeToColor(container, 5);
    expect(draftText()).toBe("CHARACTER_COLOR:5");

    fireEvent.click(screen.getByRole("radio", { name: /CHARACTER_COLOR/ }));

    expect(draftText()).toBe("CHARACTER_COLOR:5");
  });

  it("다른 템플릿을 고르면 0번 색부터 시작한다", () => {
    const { container } = render(<Harness />);

    swipeToColor(container, 5);
    fireEvent.click(screen.getByRole("radio", { name: /BASIC/ }));

    expect(draftText()).toBe("BASIC:0");
  });
});
