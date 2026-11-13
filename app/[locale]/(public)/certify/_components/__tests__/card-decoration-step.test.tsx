import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { useFormik } from "formik";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardDecorationStep } from "@/app/[locale]/(public)/certify/_components/card-decoration-step";
import {
  CardSticker,
  CertificationFormValues,
  DEFAULT_CARD_RECORD,
} from "@/core/challenge/types";

// 문구에 넘긴 값(예: 스티커 최대 개수)도 확인할 수 있게 key 뒤에 붙인다
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: Record<string, unknown>) =>
    values ? `${key}:${JSON.stringify(values)}` : key,
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ back: vi.fn(), push: vi.fn() }),
}));
vi.mock("sonner", () => ({ toast: vi.fn() }));

type SetBackGuard = (guard: (() => boolean) | null) => void;

interface HarnessProps {
  setBackGuard: SetBackGuard;
  hasFailed?: boolean;
  stickers?: CardSticker[];
}

const STICKER: CardSticker = {
  stickerKey: "PROUD_1",
  x: 30,
  y: 30,
  scale: 1,
  rotation: 0,
};

const Harness = ({
  setBackGuard,
  hasFailed = false,
  stickers = [STICKER],
}: HarnessProps) => {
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
        stickers,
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

  it("선택한 항목만 지우기 버튼을 보여 준다", () => {
    const { container } = renderStep();
    const [stickerItem, recordItem] = findItems(container);

    fireEvent.pointerDown(recordItem, { isPrimary: true, pointerId: 1 });
    expect(screen.queryByLabelText("removeRecord")).not.toBeNull();
    expect(screen.queryByLabelText("removeSticker")).toBeNull();

    fireEvent.pointerDown(stickerItem, { isPrimary: true, pointerId: 2 });
    expect(screen.queryByLabelText("removeSticker")).not.toBeNull();
    expect(screen.queryByLabelText("removeRecord")).toBeNull();
  });

  it("기록을 지우면 캔버스에서 빠지고 스타일을 고르면 다시 붙는다", () => {
    const { container } = renderStep();
    const [, recordItem] = findItems(container);

    fireEvent.pointerDown(recordItem, { isPrimary: true, pointerId: 1 });
    fireEvent.click(screen.getByLabelText("removeRecord"));
    expect(findItems(container)).toHaveLength(1);

    fireEvent.click(
      screen.getByLabelText(`recordStyle:${JSON.stringify({ number: 1 })}`),
    );
    expect(findItems(container)).toHaveLength(2);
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

  it("스티커가 3개면 4번째는 붙이지 않고 3개까지라고 알린다", () => {
    vi.mocked(toast).mockClear();
    const { container } = render(
      <Harness setBackGuard={vi.fn()} stickers={[STICKER, STICKER, STICKER]} />,
    );

    fireEvent.click(screen.getByText("PROUD"));
    fireEvent.click(screen.getAllByLabelText("addSticker")[0]);

    // 스티커 3개 + 기록 1개
    expect(findItems(container)).toHaveLength(4);
    expect(toast).toHaveBeenCalledWith('stickerLimit:{"max":3}');
  });

  it("스티커가 2개면 3번째는 붙인다", () => {
    vi.mocked(toast).mockClear();
    const { container } = render(
      <Harness setBackGuard={vi.fn()} stickers={[STICKER, STICKER]} />,
    );

    fireEvent.click(screen.getByText("PROUD"));
    fireEvent.click(screen.getAllByLabelText("addSticker")[0]);

    expect(findItems(container)).toHaveLength(4);
    expect(toast).not.toHaveBeenCalled();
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
