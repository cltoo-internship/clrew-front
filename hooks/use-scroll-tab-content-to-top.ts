import { useLayoutEffect, useRef } from "react";

interface ScrollTabContentToTopOptions {
  tab: string;
  // sticky 탭 바로 위 영역. 이 영역의 bottom 이 탭의 원래 위치다
  anchor: Element | null;
  // 탭이 붙는 고정 헤더 높이
  topOffset: number;
  // 탭을 바꾸기 직전에 탭이 헤더 아래 붙어 있었는지
  isTabStuck: boolean;
}

// 탭을 바꾸면 새 탭 콘텐츠가 맨 위부터 보이게 한다.
// 탭이 헤더 아래 붙은 상태에서 바꾸면, 새 탭의 위 영역 길이가 달라져도 탭을 다시 헤더 바로 아래에 붙인다.
// 붙지 않은 상태였어도 새 탭의 위 영역이 짧아져 탭이 헤더 위로 올라갔으면(정보 나눠요 → 함께 달려요) 같은 위치로 맞춘다.
// 그 외에는 새 콘텐츠의 맨 위가 이미 보이므로 그대로 둔다
export function useScrollTabContentToTop({
  tab,
  anchor,
  topOffset,
  isTabStuck,
}: ScrollTabContentToTopOptions) {
  const previousTab = useRef(tab);

  // 그리기 전에 맞춰야 바뀐 탭이 엉뚱한 위치에 한 번 보였다가 튀지 않는다
  useLayoutEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;
    if (!anchor) return;

    // 새 탭이 그려진 뒤의 탭 원래 위치와 헤더 선의 거리
    const distance = anchor.getBoundingClientRect().bottom - topOffset;
    if ((isTabStuck || distance < 0) && distance !== 0) {
      window.scrollBy({ top: distance });
    }
  }, [tab, anchor, topOffset, isTabStuck]);
}
