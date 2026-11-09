import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { showActionToast } from "@/components/ui/action-toast";

type RenderToast = (id: string | number) => React.ReactElement;

const { custom, dismiss } = vi.hoisted(() => ({
  custom:
    vi.fn<
      (render: RenderToast, options: { duration?: number }) => string | number
    >(),
  dismiss: vi.fn<(id: string | number) => void>(),
}));

vi.mock("sonner", () => ({ toast: { custom, dismiss } }));

// sonner 에 넘긴 그리기 함수와 옵션을 꺼낸다
const lastToast = () => {
  const call = custom.mock.lastCall;
  if (!call) throw new Error("toast.custom 이 호출되지 않았다");
  const [renderToast, options] = call;
  return { renderToast, options };
};

afterEach(() => {
  cleanup();
  custom.mockClear();
  dismiss.mockClear();
});

describe("showActionToast", () => {
  it("기본은 3초 동안 보이고 눌러도 닫히지 않는다", () => {
    showActionToast({ tone: "success", title: "저장했어요" });
    const { renderToast, options } = lastToast();

    expect(options.duration).toBe(3000);

    render(renderToast("toast-1"));
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.click(screen.getByText("저장했어요"));
    expect(dismiss).not.toHaveBeenCalled();
  });

  it("duration 을 주면 그 시간 동안 보이고, dismissOnTap 이면 누를 때 바로 닫힌다", () => {
    showActionToast({
      tone: "success",
      title: "게시글이 등록됐어요",
      duration: 2000,
      dismissOnTap: true,
    });
    const { renderToast, options } = lastToast();

    expect(options.duration).toBe(2000);

    render(renderToast("toast-2"));
    fireEvent.click(
      screen.getByRole("button", { name: "게시글이 등록됐어요" }),
    );
    expect(dismiss).toHaveBeenCalledWith("toast-2");
  });
});
