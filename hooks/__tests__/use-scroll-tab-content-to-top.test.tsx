import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useScrollTabContentToTop } from "@/hooks/use-scroll-tab-content-to-top";

const HEADER_HEIGHT = 48;

// 탭 바로 위 영역. bottom 이 곧 탭의 원래 위치다
const createAnchor = (bottom: number) => {
  const anchor = document.createElement("div");
  anchor.getBoundingClientRect = () => new DOMRect(0, bottom - 300, 390, 300);
  return anchor;
};

// anchor 는 탭을 바꾼 뒤(새 탭이 그려진 뒤)의 위치, isTabStuck 은 바꾸기 직전 상태다
const renderTabs = (anchor: Element, isTabStuck: boolean) =>
  renderHook(
    ({ tab }) =>
      useScrollTabContentToTop({
        tab,
        anchor,
        topOffset: HEADER_HEIGHT,
        isTabStuck,
      }),
    { initialProps: { tab: "info" } },
  );

describe("useScrollTabContentToTop", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("처음 그릴 때는 스크롤하지 않는다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});

    renderTabs(createAnchor(-500), true);

    expect(scrollBy).not.toHaveBeenCalled();
  });

  it("탭이 헤더 아래 붙은 상태에서 바꾸면 새 탭 콘텐츠 맨 위로 스크롤한다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    // 새 탭의 위 영역이 짧아져 탭 원래 위치가 화면 위로 더 올라간 경우
    const { rerender } = renderTabs(createAnchor(-500), true);

    rerender({ tab: "run" });

    // 탭이 헤더 바로 아래(48px)에 오도록 548px 위로 올린다
    expect(scrollBy).toHaveBeenCalledWith({ top: -548 });
  });

  it("탭이 붙은 상태에서 바꿨는데 위 영역이 길어져 탭이 내려가도 다시 헤더 아래에 붙인다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    const { rerender } = renderTabs(createAnchor(196), true);

    rerender({ tab: "run" });

    expect(scrollBy).toHaveBeenCalledWith({ top: 148 });
  });

  it("탭이 붙지 않았어도 새 탭의 위 영역이 짧아져 탭이 헤더 위로 올라가면 다시 헤더 아래에 붙인다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    // 정보 나눠요 → 함께 달려요: 위 영역(이미지 · 정보 카드 · 버튼)이 사라져 탭 원래 위치가 화면 위로 올라간 경우
    const { rerender } = renderTabs(createAnchor(-250), false);

    rerender({ tab: "run" });

    expect(scrollBy).toHaveBeenCalledWith({ top: -298 });
  });

  it("탭이 붙지 않은 상태면 탭을 바꿔도 스크롤하지 않는다", () => {
    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    const { rerender } = renderTabs(createAnchor(300), false);

    rerender({ tab: "run" });

    expect(scrollBy).not.toHaveBeenCalled();
  });
});
