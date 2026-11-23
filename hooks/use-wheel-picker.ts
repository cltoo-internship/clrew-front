import { KeyboardEvent, useEffect, useRef, useState } from "react";

// 휠 한 칸의 높이(px). WheelPicker 의 칸 높이(h-9)와 위아래 여백(py-9)이 이 값과 같아야 가운데 칸이 맞는다
export const WHEEL_ITEM_HEIGHT = 36;

// 스크롤이 멈췄다고 보는 시간. 관성 스크롤과 스냅이 끝난 뒤 한 번만 값을 알린다
const SCROLL_SETTLE_MS = 120;

// 스크롤 위치 → 가운데에 온 칸 번호. 끝에서 튕기는 동안(음수, 범위 밖)에도 범위 안으로 맞춘다
export const getWheelIndex = (scrollTop: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.round(scrollTop / WHEEL_ITEM_HEIGHT)));

interface UseWheelPickerParams {
  count: number;
  selectedIndex: number;
  onChange: (index: number) => void;
}

// 세로 스크롤 스냅 휠. 굴리는 동안은 가운데 칸(activeIndex)만 바꿔 그리고, 멈춘 뒤에 onChange 로 값을 알린다.
// 칸마다 알리면 관성 스크롤 한 번에 폼 검증이 수십 번 돌아 스크롤이 끊긴다
export const useWheelPicker = ({
  count,
  selectedIndex,
  onChange,
}: UseWheelPickerParams) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const settleTimerRef = useRef<number>();
  const [activeIndex, setActiveIndex] = useState(selectedIndex);

  // 처음 그릴 때와 바깥에서 값이 바뀔 때 그 칸으로 맞춘다. 직접 굴려서 바뀐 값이면 이미 그 자리라 움직이지 않는다
  useEffect(() => {
    const container = containerRef.current;
    if (
      container &&
      getWheelIndex(container.scrollTop, count) !== selectedIndex
    ) {
      container.scrollTop = selectedIndex * WHEEL_ITEM_HEIGHT;
    }
    setActiveIndex(selectedIndex);
  }, [selectedIndex, count]);

  useEffect(() => () => window.clearTimeout(settleTimerRef.current), []);

  const handleScroll = () => {
    const container = containerRef.current;
    if (!container) return;

    const index = getWheelIndex(container.scrollTop, count);
    setActiveIndex(index);
    window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(() => {
      if (index !== selectedIndex) onChange(index);
    }, SCROLL_SETTLE_MS);
  };

  const scrollToIndex = (index: number, behavior: ScrollBehavior) =>
    containerRef.current?.scrollTo({
      top: Math.min(count - 1, Math.max(0, index)) * WHEEL_ITEM_HEIGHT,
      behavior,
    });

  // 키보드로는 한 칸씩 바로 옮긴다 (부드럽게 굴리면 연속 입력이 밀린다)
  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    scrollToIndex(activeIndex + step, "auto");
  };

  return {
    containerRef,
    activeIndex,
    handleScroll,
    handleKeyDown,
    scrollToIndex,
  };
};
