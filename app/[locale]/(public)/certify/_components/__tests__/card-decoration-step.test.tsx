import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useFormik } from "formik";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardDecorationStep } from "@/app/[locale]/(public)/certify/_components/card-decoration-step";
import {
  CertificationFormValues,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: vi.fn() }));

type SetBackGuard = (guard: (() => boolean) | null) => void;

interface HarnessProps {
  setBackGuard: SetBackGuard;
  hasFailed?: boolean;
}

const Harness = ({ setBackGuard, hasFailed = false }: HarnessProps) => {
  const formik = useFormik<CertificationFormValues>({
    initialValues: {
      raceIds: [1],
      distanceKm: "5.20",
      duration: "00:29:48",
      image: null,
      draft: {
        template: "PHOTO",
        colorIndex: 0,
        record: DEFAULT_CARD_RECORD,
        stickers: [
          { stickerKey: "PROUD_1", x: 30, y: 30, scale: 1, rotation: 0 },
        ],
      },
    },
    onSubmit: () => {},
  });

  return (
    <CardDecorationStep
      formik={formik}
      imageUrl="/photo.jpg"
      setBackGuard={setBackGuard}
      hasFailed={hasFailed}
      onSubmit={vi.fn()}
    />
  );
};

const findItems = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>("[data-card-item]"));

const renderStep = () => {
  const setBackGuard = vi.fn<SetBackGuard>();
  const view = render(<Harness setBackGuard={setBackGuard} />);

  return {
    ...view,
    // 뒤로가기를 눌렀을 때처럼 guard 를 불러 나가기 확인을 띄운다
    openExitConfirm: () => act(() => void setBackGuard.mock.lastCall?.[0]?.()),
  };
};

describe("CardDecorationStep", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("스티커는 선택하면 지울 수 있고 기록은 지울 수 없다", () => {
    const { container } = renderStep();
    const [stickerItem, recordItem] = findItems(container);

    fireEvent.pointerDown(recordItem, { isPrimary: true, pointerId: 1 });
    expect(screen.queryByLabelText("removeSticker")).toBeNull();

    fireEvent.pointerDown(stickerItem, { isPrimary: true, pointerId: 2 });
    expect(screen.queryByLabelText("removeSticker")).not.toBeNull();
  });

  it("빈 곳을 누르면 선택을 해제한다", () => {
    const { container } = renderStep();
    const [stickerItem] = findItems(container);

    fireEvent.pointerDown(stickerItem, { isPrimary: true, pointerId: 1 });
    fireEvent.pointerUp(stickerItem, { pointerId: 1 });
    fireEvent.click(stickerItem.parentElement as HTMLElement);

    expect(screen.queryByLabelText("removeSticker")).toBeNull();
  });

  it("안전 영역 가이드를 표시한다", () => {
    const { container } = renderStep();

    expect(container.querySelector('[data-safe-area="top"]')).not.toBeNull();
    expect(container.querySelector('[data-safe-area="bottom"]')).not.toBeNull();
  });

  it("옛 말풍선 입력을 쓰지 않는다", () => {
    const { container } = renderStep();

    expect(container.querySelector("input")).toBeNull();
  });

  it("실패한 뒤에는 CTA 를 [다시 시도하기]로 바꾼다", () => {
    render(<Harness setBackGuard={vi.fn()} hasFailed />);

    expect(screen.queryByText("retry")).not.toBeNull();
    expect(screen.queryByText("submit")).toBeNull();
  });

  it("[나가기]는 스티커를 지우고 한 단계 뒤로 간다", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { container, openExitConfirm } = renderStep();

    openExitConfirm();
    fireEvent.click(screen.getByText("exitLeave"));

    expect(findItems(container)).toHaveLength(1);
    expect(back).toHaveBeenCalledOnce();
  });

  it("[계속 꾸미기]는 닫기만 한다", () => {
    const back = vi.spyOn(window.history, "back").mockImplementation(() => {});
    const { container, openExitConfirm } = renderStep();

    openExitConfirm();
    fireEvent.click(screen.getByText("exitContinue"));

    expect(screen.queryByText("exitContinue")).toBeNull();
    expect(findItems(container)).toHaveLength(2);
    expect(back).not.toHaveBeenCalled();
  });
});
