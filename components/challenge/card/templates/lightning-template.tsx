import { Icons } from "@/components/icons";
import { CardTemplateProps } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// colorIndex 는 DB 에 저장되므로 순서를 바꾸지 않는다
const COLORS = [
  {
    card: "bg-[#0b0b0b]",
    panel: "bg-brand-500",
    bolt: "text-[#0b0b0b]",
    tag: "text-[#0b0b0b]",
    figure: "text-white",
    divider: "bg-[#3a3a3a]",
    footer: "text-white",
  },
  {
    card: "bg-gray-50",
    panel: "bg-brand-500",
    bolt: "text-gray-50",
    tag: "text-gray-50",
    figure: "text-gray-950",
    divider: "bg-[#3a3a3a]",
    footer: "text-gray-950",
  },
  {
    card: "bg-brand-500",
    panel: "bg-gray-950",
    bolt: "text-brand-500",
    tag: "text-gray-50",
    figure: "text-gray-950",
    divider: "bg-gray-500",
    footer: "text-gray-500",
  },
];

const LAYOUTS = {
  STORY: {
    panel: "h-[92.59cqw]",
    bolt: "left-[14.44cqw] top-[11.67cqw] w-[76.64cqw]",
    content: "top-[105.05cqw]",
    footer: "top-[63.94cqw]",
  },
  FEED: {
    panel: "h-[51.44cqw]",
    bolt: "left-[44.49cqw] top-[4.98cqw] w-[41.82cqw]",
    content: "top-[56.91cqw]",
    footer: "top-[61.88cqw]",
  },
};

const DISTANCE_SIZE_CLASS_NAMES = [
  "text-[31.64cqw]",
  "text-[26cqw]",
  "text-[21cqw]",
  "text-[18cqw]",
];

const FIGURE_LABEL_CLASS_NAME =
  "font-card-mono text-[2.8cqw] font-bold leading-none tracking-[0.56cqw] text-[#8a8a8a]";
const FIGURE_VALUE_CLASS_NAME =
  "mt-[3.25cqw] font-card-noto text-[5.93cqw] font-bold leading-none";

export const LightningTemplate = ({
  figures,
  ratio,
  colorIndex,
}: CardTemplateProps) => {
  const colors = COLORS[colorIndex];
  const layout = LAYOUTS[ratio];

  return (
    <div className={cn("relative size-full", colors.card)}>
      <div
        className={cn(
          "absolute left-[4.07cqw] top-[4.07cqw] w-[91.85cqw] overflow-hidden rounded-[3.7cqw]",
          colors.panel,
          layout.panel,
        )}
      >
        <Icons.cardLightning
          className={cn("absolute", colors.bolt, layout.bolt)}
        />
        <span
          className={cn(
            "absolute left-[4.77cqw] top-[4.24cqw] font-card-mono text-[3.32cqw] font-bold leading-none tracking-[0.66cqw]",
            colors.tag,
          )}
        >
          TODAY&apos;S RUN
        </span>
      </div>
      <div className={cn("absolute inset-x-[6.67cqw]", layout.content)}>
        <span className="absolute left-0 top-0 font-card-mono text-[2.9cqw] font-bold leading-none tracking-[0.44cqw] text-[#8a8a8a]">
          {figures.date}
        </span>
        <div
          className={cn(
            "absolute left-0 top-[0.5cqw] flex items-baseline gap-[3.3cqw] whitespace-nowrap font-card-noto font-black leading-none",
            colors.figure,
          )}
        >
          <span
            className={cn(
              DISTANCE_SIZE_CLASS_NAMES[getDistanceSizeStep(figures.distance)],
              "skew-x-[-6.84deg] scale-y-[0.99] leading-[31.64cqw]",
            )}
          >
            {figures.distance}
          </span>
          <span className="relative top-[2cqw] text-[8.89cqw]">km</span>
        </div>
        <div
          className={cn(
            "absolute inset-x-0 top-[41.24cqw] h-[0.37cqw]",
            colors.divider,
          )}
        />
        <div className="absolute inset-x-0 top-[44.5cqw] grid grid-cols-[45.19cqw_1fr]">
          <div>
            <p className={FIGURE_LABEL_CLASS_NAME}>TIME</p>
            <p className={cn(FIGURE_VALUE_CLASS_NAME, colors.figure)}>
              {figures.clock}
            </p>
          </div>
          <div>
            <p className={FIGURE_LABEL_CLASS_NAME}>AVG PACE</p>
            <p className={cn(FIGURE_VALUE_CLASS_NAME, colors.figure)}>
              {figures.pace}/km
            </p>
          </div>
        </div>
        <p
          className={cn(
            "absolute left-0 font-card-noto text-[3.22cqw] font-black leading-none",
            colors.footer,
            layout.footer,
          )}
        >
          Together, CLRUNNERS!
        </p>
      </div>
    </div>
  );
};
