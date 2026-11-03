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

// 가로 scroll-snap 캐러셀에서 지금 보이는 장의 순서를 스크롤 위치로 계산한다 (한 장 = 컨테이너 너비)
export const useSnapCarouselIndex = (slideCount: number) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    setIndex(
      getSnapIndex(container.scrollLeft, container.clientWidth, slideCount),
    );
  }, [slideCount]);

  return { containerRef, index, handleScroll };
};
