"use client";

import { useId } from "react";

import { useWheelPicker } from "@/hooks/use-wheel-picker";
import { cn } from "@/util/other-utils";

interface WheelPickerProps {
  // 칸에 그릴 문구. 번호(index)로 고른 칸을 주고받는다
  options: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  ariaLabel: string;
  className?: string;
}

// 위아래로 굴려 고르는 휠. 세 칸이 보이고 가운데 칸이 고른 값이다.
// 칸 높이(h-9)와 위아래 여백(py-9)은 hooks/use-wheel-picker.ts 의 WHEEL_ITEM_HEIGHT(36px)와 같아야 한다
export const WheelPicker = ({
  options,
  selectedIndex,
  onChange,
  ariaLabel,
  className,
}: WheelPickerProps) => {
  const id = useId();
  const {
    containerRef,
    activeIndex,
    handleScroll,
    handleKeyDown,
    scrollToIndex,
  } = useWheelPicker({ count: options.length, selectedIndex, onChange });

  return (
    <div
      ref={containerRef}
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-activedescendant={`${id}-${activeIndex}`}
      onScroll={handleScroll}
      onKeyDown={handleKeyDown}
      className={cn(
        // 페이지가 같이 밀리지 않게 휠 안에서만 스크롤한다. 위아래 칸은 흐리게 사라진다
        "scrollbar-hide h-[108px] snap-y snap-mandatory overflow-y-auto overscroll-y-contain py-9 [mask-image:linear-gradient(to_bottom,transparent,black_38%,black_62%,transparent)] [scrollbar-width:none] focus-visible:outline-none",
        className,
      )}
    >
      {options.map((option, index) => (
        <div
          key={option}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === activeIndex}
          onClick={() => scrollToIndex(index, "smooth")}
          className={cn(
            "flex h-9 cursor-pointer snap-center items-center justify-center text-title-bold-20 tabular-nums transition-[transform,color] duration-150 ease-out motion-reduce:transition-none",
            index === activeIndex
              ? "text-gray-950"
              : "scale-[0.8] text-gray-300",
          )}
        >
          {option}
        </div>
      ))}
    </div>
  );
};
