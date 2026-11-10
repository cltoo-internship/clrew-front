import { CertificationCardRatio } from "@/core/challenge/enums";
import { CardFigures } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// 캐릭터 카드(CHARACTER_1·2)와 캐릭터 컬러 0~3번이 같은 자리에 같은 크기로 그리는 기록 묶음이다
const TOP_CLASS_NAMES = {
  STORY: "top-[122.63cqw]",
  FEED: "top-[78.19cqw]",
};

const DISTANCE_SIZE_CLASS_NAMES = [
  "text-[24.26cqw]",
  "text-[24.26cqw]",
  "text-[22cqw]",
  "text-[19cqw]",
];

export interface CharacterFiguresColors {
  tag: string;
  figure: string;
  unit: string;
}

interface CharacterFiguresProps {
  figures: CardFigures;
  ratio: CertificationCardRatio;
  label: string;
  colors: CharacterFiguresColors;
}

export const CharacterFigures = ({
  figures,
  ratio,
  label,
  colors,
}: CharacterFiguresProps) => (
  <div className={cn("absolute inset-x-0", TOP_CLASS_NAMES[ratio])}>
    <p
      className={cn(
        "text-center font-card-noto text-[3.33cqw] font-black leading-none",
        colors.tag,
      )}
    >
      {label}
    </p>
    <div className="mt-[1.23cqw] flex translate-x-[0.82cqw] items-baseline justify-center gap-[2.47cqw] whitespace-nowrap font-card-noto font-black leading-none">
      <span
        className={cn(
          DISTANCE_SIZE_CLASS_NAMES[getDistanceSizeStep(figures.distance)],
          "skew-x-[-9.09deg] scale-y-[0.99] leading-[24.26cqw]",
          colors.figure,
        )}
      >
        {figures.distance}
      </span>
      <span className={cn("text-[8.33cqw]", colors.unit)}>km</span>
    </div>
    <p
      className={cn(
        "mt-[2.25cqw] translate-x-[4.1cqw] whitespace-pre text-center font-card-noto text-[5.37cqw] font-bold leading-none",
        colors.figure,
      )}
    >
      {`${figures.clock}  ·  ${figures.pace}/km`}
    </p>
  </div>
);
