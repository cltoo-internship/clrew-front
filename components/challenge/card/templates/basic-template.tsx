import { Icons } from "@/components/icons";
import { CardTemplateProps } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// colorIndex 는 DB 에 저장되므로 순서를 바꾸지 않는다
const COLORS = [
  { card: "bg-brand-500", accent: "bg-gray-950", bolt: "text-gray-950" },
  { card: "bg-[#f7f7f7]", accent: "bg-brand-500", bolt: "text-brand-500" },
];

const LAYOUTS = {
  STORY: {
    bolt: "left-[53.09cqw] top-[21.11cqw] w-[41.18cqw]",
    content: "top-[63.79cqw]",
    distance: "mt-[0.82cqw]",
    kilometers: "mt-[6.17cqw]",
    rows: "mt-[9.32cqw]",
    row: "h-[15.64cqw]",
    footer: "mt-[1.23cqw]",
  },
  FEED: {
    bolt: "left-[73.65cqw] top-[18.28cqw] w-[22.66cqw]",
    content: "top-[35.39cqw]",
    distance: "mt-[0.41cqw]",
    kilometers: "mt-[2.88cqw]",
    rows: "mt-[3.56cqw]",
    row: "h-[14.2cqw]",
    footer: "mt-[3.7cqw]",
  },
};

const DISTANCE_SIZE_CLASS_NAMES = [
  "text-[30.86cqw]",
  "text-[30.86cqw]",
  "text-[26cqw]",
  "text-[22cqw]",
];

interface FigureRowProps {
  label: string;
  value: string;
  className: string;
}

const FigureRow = ({ label, value, className }: FigureRowProps) => (
  <div
    className={cn(
      "flex justify-between border-t border-gray-950 pt-[3.29cqw]",
      className,
    )}
  >
    <span className="mt-[1.23cqw] font-card-mono text-[3.29cqw] font-bold leading-[1.15] tracking-[0.46cqw] text-gray-500">
      {label}
    </span>
    <span className="font-card-inter text-[5.76cqw] font-bold leading-[1.15] text-gray-950">
      {value}
    </span>
  </div>
);

export const BasicTemplate = ({
  figures,
  ratio,
  colorIndex,
}: CardTemplateProps) => {
  const colors = COLORS[colorIndex];
  const layout = LAYOUTS[ratio];

  return (
    <div
      className={cn("relative size-full border border-gray-100", colors.card)}
    >
      <Icons.cardBolt
        className={cn("absolute rotate-[15deg]", colors.bolt, layout.bolt)}
      />
      <div className={cn("absolute inset-x-[7.41cqw]", layout.content)}>
        <div className="flex items-center gap-[2.47cqw]">
          <span className={cn("size-[4.12cqw]", colors.accent)} />
          <span className="font-card-mono text-[3.29cqw] font-bold leading-[1.15] tracking-[0.66cqw] text-gray-700">
            TODAY&apos;S RUN
          </span>
        </div>
        <p
          className={cn(
            DISTANCE_SIZE_CLASS_NAMES[getDistanceSizeStep(figures.distance)],
            "ml-[-2.06cqw] whitespace-nowrap font-card-inter font-black leading-[30.86cqw] tracking-[-2.16cqw] text-gray-950",
            layout.distance,
          )}
        >
          {figures.distance}
        </p>
        <p
          className={cn(
            "ml-[0.82cqw] font-card-inter text-[3.7cqw] font-bold leading-[1.15] tracking-[1.48cqw] text-gray-500",
            layout.kilometers,
          )}
        >
          KILOMETERS
        </p>
        <div className={layout.rows}>
          <FigureRow
            label="TIME"
            value={figures.clock}
            className={layout.row}
          />
          <FigureRow
            label="AVG PACE"
            value={`${figures.pace} /km`}
            className={layout.row}
          />
          {ratio === "STORY" && (
            <FigureRow
              label="DATE"
              value={figures.date}
              className={layout.row}
            />
          )}
          <div className="border-t border-gray-950" />
        </div>
        <p
          className={cn(
            "ml-[0.82cqw] font-card-inter text-[2.88cqw] font-bold leading-[1.15] tracking-[0.17cqw] text-gray-500",
            layout.footer,
          )}
        >
          Together, CLRUNNERS!
        </p>
      </div>
    </div>
  );
};
