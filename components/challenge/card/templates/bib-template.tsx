import { CardTemplateProps } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// colorIndex 는 DB 에 저장되므로 순서를 바꾸지 않는다
const COLORS = [
  {
    card: "bg-black",
    strip: "bg-gray-500",
    shadow: "shadow-[0_4.12cqw_8.23cqw_0_rgba(255,255,255,0.3)]",
  },
  {
    card: "bg-gray-50",
    strip: "bg-gray-950",
    shadow: "shadow-[0_4.12cqw_8.23cqw_0_rgba(0,0,0,0.3)]",
  },
];

const BIB_TOP_CLASS_NAMES = {
  STORY: "top-[45.38cqw]",
  FEED: "top-[19.05cqw]",
};

const DISTANCE_SIZE_CLASS_NAMES = [
  "text-[36.21cqw]",
  "text-[36.21cqw]",
  "text-[31cqw]",
  "text-[26cqw]",
];

// 옷핀 자리. 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 순서다
const PINS = [
  {
    bar: "left-[3.29cqw] top-[15.64cqw]",
    dot: "left-[2.47cqw] top-[15.43cqw]",
  },
  {
    bar: "left-[76.95cqw] top-[15.64cqw]",
    dot: "left-[76.13cqw] top-[15.43cqw]",
  },
  { bar: "left-[3.29cqw] top-[64.2cqw]", dot: "left-[2.47cqw] top-[63.99cqw]" },
  {
    bar: "left-[76.95cqw] top-[64.2cqw]",
    dot: "left-[76.13cqw] top-[63.99cqw]",
  },
];

// 장식용 바코드 막대 너비
const BARCODE_BAR_CLASS_NAMES = [
  ...["w-[0.82cqw]", "w-[0.41cqw]", "w-[0.41cqw]", "w-[1.23cqw]"],
  ...["w-[0.41cqw]", "w-[0.82cqw]", "w-[0.41cqw]", "w-[0.41cqw]"],
  ...["w-[0.82cqw]", "w-[1.23cqw]", "w-[0.41cqw]", "w-[0.41cqw]"],
  ...["w-[0.82cqw]", "w-[0.41cqw]", "w-[1.23cqw]", "w-[0.41cqw]"],
  ...["w-[0.82cqw]", "w-[0.41cqw]", "w-[0.41cqw]", "w-[0.82cqw]"],
  ...["w-[0.41cqw]", "w-[1.23cqw]"],
];

export const BibTemplate = ({
  figures,
  ratio,
  colorIndex,
}: CardTemplateProps) => {
  const colors = COLORS[colorIndex];

  return (
    <div className={cn("relative size-full", colors.card)}>
      <div
        className={cn(
          "absolute left-[7.81cqw] h-[80.66cqw] w-[85.19cqw] rotate-3 overflow-hidden rounded-[2.47cqw] bg-white",
          colors.shadow,
          BIB_TOP_CLASS_NAMES[ratio],
        )}
      >
        <div className="absolute inset-x-0 top-0 h-[12.35cqw] bg-brand-500" />
        <span className="absolute left-[4.94cqw] top-[4.12cqw] whitespace-nowrap font-card-inter text-[3.7cqw] font-black leading-[1.15] tracking-[0.22cqw] text-gray-950">
          TOGETHER, CLRUNNERS!
        </span>
        <span className="absolute right-[4.94cqw] top-[4.12cqw] font-card-mono text-[3.29cqw] font-bold leading-[1.15] text-gray-950">
          {figures.date}
        </span>
        <p
          className={cn(
            DISTANCE_SIZE_CLASS_NAMES[getDistanceSizeStep(figures.distance)],
            "absolute inset-x-0 top-[15.64cqw] whitespace-nowrap text-center font-card-anton leading-[36.21cqw] tracking-[-0.36cqw] text-gray-950",
          )}
        >
          {figures.distance}
        </p>
        <p className="absolute inset-x-0 top-[55.14cqw] text-center font-card-inter text-[3.29cqw] font-bold leading-[1.15] tracking-[1.32cqw] text-gray-500">
          KILOMETERS
        </p>
        <p className="absolute inset-x-0 top-[61.73cqw] whitespace-pre text-center font-card-inter text-[3.5cqw] font-bold leading-[1.15] text-gray-800">
          {`TIME ${figures.clock}   ·   PACE ${figures.pace}/km`}
        </p>
        <div
          className={cn(
            "absolute inset-x-0 top-[70.78cqw] h-[9.88cqw]",
            colors.strip,
          )}
        />
        <div className="absolute left-[52.67cqw] top-[72.84cqw] flex h-[5.76cqw] gap-[0.45cqw]">
          {BARCODE_BAR_CLASS_NAMES.map((barClassName, index) => (
            <span key={index} className={cn("bg-white", barClassName)} />
          ))}
        </div>
        {PINS.map(({ bar, dot }) => (
          <span key={bar}>
            <span
              className={cn(
                "absolute h-[1.65cqw] w-[4.94cqw] rounded-[0.82cqw] bg-gray-400",
                bar,
              )}
            />
            <span
              className={cn(
                "absolute size-[2.06cqw] rounded-full bg-gray-500",
                dot,
              )}
            />
          </span>
        ))}
      </div>
    </div>
  );
};
