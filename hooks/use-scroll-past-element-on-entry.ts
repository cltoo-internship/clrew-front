import { useEffect, useRef } from "react";

interface ScrollPastElementOnEntryOptions {
  // 이 영역이 헤더 위로 다 지나간 위치까지 내린다
  element: Element | null;
  // 고정 헤더 높이
  topOffset: number;
  enabled: boolean;
}

// 처음 그려질 때 한 번만 element 바로 아래가 헤더 선에 닿게 스크롤한다.
// 커뮤니티 게시글의 [정보 더 보기] 로 이벤트 상세에 들어오면 탭이 헤더 아래 붙은 상태(E1-2)로 보여 주는 데 쓴다
export function useScrollPastElementOnEntry({
  element,
  topOffset,
  enabled,
}: ScrollPastElementOnEntryOptions) {
  const hasScrolled = useRef(false);

  useEffect(() => {
    if (!enabled || !element || hasScrolled.current) return;
    hasScrolled.current = true;

    const distance = element.getBoundingClientRect().bottom - topOffset;
    if (distance > 0) window.scrollBy({ top: distance });
  }, [element, topOffset, enabled]);
}
