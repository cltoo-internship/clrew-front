import { useEffect, useState } from "react";

interface ElementOutOfViewOptions {
  // 화면 위쪽을 가리는 고정 헤더 높이. 요소가 이 선 위로 다 지나가면 지나간 것으로 본다
  topOffset?: number;
}

// 요소가 스크롤로 화면 위쪽(고정 헤더 아래 선)을 완전히 지나갔는지. 화면 아래쪽에 있어 안 보이는 것은 false 다
export function useElementOutOfView(
  element: Element | null,
  { topOffset = 0 }: ElementOutOfViewOptions = {},
) {
  const [isOutOfView, setIsOutOfView] = useState(false);

  useEffect(() => {
    if (!element) return;

    // IntersectionObserver 는 경계에 딱 닿은 요소도 겹친 것으로 본다.
    // 요소 끝이 topOffset 선에 정확히 닿은 위치(예: 탭이 헤더 바로 아래 붙은 순간)도 지나간 것으로 잡도록 1px 더 줄인다
    const observer = new IntersectionObserver(
      ([entry]) =>
        setIsOutOfView(
          !entry.isIntersecting && entry.boundingClientRect.top < topOffset,
        ),
      { rootMargin: `-${topOffset + 1}px 0px 0px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, topOffset]);

  return Boolean(element) && isOutOfView;
}
