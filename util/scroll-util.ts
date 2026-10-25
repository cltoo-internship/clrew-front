// 공통 레이아웃의 스크롤 영역. window 가 아닌 이 엘리먼트가 스크롤된다.
export const SCROLL_CONTAINER_ID = "scroll-container";

export const getScrollContainer = (): HTMLElement | null => {
  if (typeof window === "undefined") return null;

  return document.getElementById(SCROLL_CONTAINER_ID);
};

export const getScrollContainerScrollTop = (): number =>
  getScrollContainer()?.scrollTop ?? 0;
