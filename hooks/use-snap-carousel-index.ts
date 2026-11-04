import { useCallback, useRef, useState } from "react";

export const getSnapIndex = (
  scrollLeft: number,
  slideWidth: number,
  slideCount: number,
) => {
  if (slideWidth <= 0 || slideCount <= 0) return 0;
  return Math.min(
    Math.max(Math.round(scrollLeft / slideWidth), 0),
    slideCount - 1,
  );
};

// 장과 장 사이 거리. 장이 하나뿐이거나 측정되지 않으면 컨테이너 너비를 쓴다
const getSlideStride = (container: HTMLElement) => {
  const [first, second] = Array.from(container.children);
  const stride =
    first instanceof HTMLElement && second instanceof HTMLElement
      ? second.offsetLeft - first.offsetLeft
      : 0;
  return stride > 0 ? stride : container.clientWidth;
};

// 가로 scroll-snap 캐러셀에서 지금 보이는 장의 순서를 스크롤 위치로 계산한다
export const useSnapCarouselIndex = (slideCount: number) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    setIndex(
      getSnapIndex(container.scrollLeft, getSlideStride(container), slideCount),
    );
  }, [slideCount]);

  return { containerRef, index, handleScroll };
};
