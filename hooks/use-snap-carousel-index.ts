import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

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

// 서버 렌더에서는 레이아웃 effect 가 돌지 않아 경고가 나므로 useEffect 로 바꿔 둔다
const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

// 가로 scroll-snap 캐러셀에서 지금 보이는 장의 순서를 스크롤 위치로 계산한다.
// initialIndex 를 주면 첫 화면을 그 장으로 그린다(그리기 전에 옮겨 첫 장이 잠깐 보이지 않게 한다)
export const useSnapCarouselIndex = (slideCount: number, initialIndex = 0) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(initialIndex);

  // 첫 진입에서만 옮긴다. 이후에는 사용자가 넘긴 위치를 지킨다
  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || initialIndex === 0) return;
    container.scrollLeft = getSlideStride(container) * initialIndex;
  }, []);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    setIndex(
      getSnapIndex(container.scrollLeft, getSlideStride(container), slideCount),
    );
  }, [slideCount]);

  return { containerRef, index, handleScroll };
};
