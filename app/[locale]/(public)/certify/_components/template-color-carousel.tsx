import { useEffect } from "react";

import { CertificationCard } from "@/components/challenge/card/certification-card";
import {
  CertificationTemplate,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { CertificationCardData } from "@/core/challenge/types";
import { useSnapCarouselIndex } from "@/hooks/use-snap-carousel-index";
import { cn } from "@/util/other-utils";

interface TemplateColorCarouselProps {
  template: CertificationTemplate;
  data: Omit<CertificationCardData, "card">;
  onColorChange: (colorIndex: number) => void;
}

// 가운데 카드의 색이 선택한 색이다. 양옆 카드는 작고 흐리게 일부만 보인다
export const TemplateColorCarousel = ({
  template,
  data,
  onColorChange,
}: TemplateColorCarouselProps) => {
  const { colorCount } = CertificationTemplateTypes[template];
  const { containerRef, index, handleScroll } =
    useSnapCarouselIndex(colorCount);

  useEffect(() => {
    onColorChange(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[24.62%]"
      >
        {Array.from({ length: colorCount }, (_, colorIndex) => (
          <CertificationCard
            key={colorIndex}
            ratio="STORY"
            certification={{
              ...data,
              card: { template, colorIndex, stickers: [] },
            }}
            className={cn(
              "w-full shrink-0 snap-center transition duration-200",
              colorIndex !== index && "scale-[0.899] opacity-45",
            )}
          />
        ))}
      </div>
      <div className="mt-[11px] flex justify-center gap-1.5">
        {Array.from({ length: colorCount }, (_, colorIndex) => (
          <span
            key={colorIndex}
            className={cn(
              "h-1.5 rounded-[3px] transition-all",
              colorIndex === index ? "w-4 bg-gray-950" : "w-1.5 bg-gray-200",
            )}
          />
        ))}
      </div>
    </>
  );
};
