import { Icons } from "@/components/icons";
import { CardTemplateProps } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// colorIndex 는 DB 에 저장되므로 순서를 바꾸지 않는다
const COLORS = [
  {
    card: "bg-brand-500",
    header: "text-[#0b0b0b]",
    paper: "text-[#0b0b0b]",
    line: "bg-[#0b0b0b]",
    wave: "text-[#0b0b0b]",
    tag: "text-brand-500",
    figure: "text-white",
    unit: "text-brand-500",
  },
  {
    card: "bg-[#0b0b0b]",
    header: "text-white",
    paper: "text-brand-500",
    line: "bg-white",
    wave: "text-brand-500",
    tag: "text-[#0b0b0b]",
    figure: "text-[#0b0b0b]",
    unit: "text-[#0b0b0b]",
  },
];

const CHARACTERS = {
  CHARACTER_1: {
    label: "TODAY'S RUN",
    images: [
      "/images/challenge/card/character-solo-1.svg",
      "/images/challenge/card/character-solo-2.svg",
    ],
    image: {
      STORY: "left-[12.35cqw] top-[30.86cqw] w-[75.97cqw]",
      FEED: "left-[27.48cqw] top-[21.81cqw] w-[45.58cqw]",
    },
    lines: {
      STORY: [
        "left-[10.56cqw] top-[51.3cqw] w-[11.3cqw]",
        "left-[13.33cqw] top-[55.56cqw] w-[8.52cqw]",
        "left-[16.11cqw] top-[59.81cqw] w-[5.74cqw]",
      ],
      FEED: [
        "left-[28.95cqw] top-[35.53cqw] w-[11.3cqw]",
        "left-[30.42cqw] top-[37.77cqw] w-[8.52cqw]",
        "left-[31.88cqw] top-[40.02cqw] w-[5.74cqw]",
      ],
    },
  },
  CHARACTER_2: {
    label: "RUN TOGETHER",
    images: [
      "/images/challenge/card/character-duo-1.svg",
      "/images/challenge/card/character-duo-2.svg",
    ],
    image: {
      STORY: "left-[7.3cqw] top-[46.09cqw] w-[86.18cqw]",
      FEED: "left-[17.77cqw] top-[27.16cqw] w-[64.63cqw]",
    },
    lines: {
      STORY: [
        "left-[3.15cqw] top-[42.96cqw] w-[11.3cqw]",
        "left-[5.93cqw] top-[47.22cqw] w-[8.52cqw]",
      ],
      FEED: [
        "left-[25.04cqw] top-[31.13cqw] w-[11.3cqw]",
        "left-[26.51cqw] top-[33.38cqw] w-[8.52cqw]",
      ],
    },
  },
};

const LAYOUTS = {
  STORY: {
    paperA: "left-[80.36cqw] top-[20.88cqw] w-[6.76cqw]",
    paperB: "left-[10.17cqw] top-[27.72cqw] w-[7.13cqw]",
    paperC: "left-[86.51cqw] top-[56.51cqw] w-[5.19cqw]",
    wave: "top-[110.28cqw]",
    figures: "top-[122.63cqw]",
  },
  FEED: {
    paperA: "left-[65.75cqw] top-[19.56cqw] w-[4.06cqw]",
    paperB: "left-[28.75cqw] top-[23.18cqw] w-[4.28cqw]",
    paperC: "left-[69.05cqw] top-[38.36cqw] w-[3.11cqw]",
    wave: "top-[65.83cqw]",
    figures: "top-[78.19cqw]",
  },
};

const DISTANCE_SIZE_CLASS_NAMES = [
  "text-[24.26cqw]",
  "text-[24.26cqw]",
  "text-[22cqw]",
  "text-[19cqw]",
];

interface CharacterTemplateProps extends CardTemplateProps {
  template: keyof typeof CHARACTERS;
}

export const CharacterTemplate = ({
  template,
  figures,
  ratio,
  colorIndex,
}: CharacterTemplateProps) => {
  const colors = COLORS[colorIndex];
  const layout = LAYOUTS[ratio];
  const character = CHARACTERS[template];

  return (
    <div className={cn("relative size-full", colors.card)}>
      <span
        className={cn(
          "absolute left-[6.48cqw] top-[7.48cqw] whitespace-nowrap font-card-noto text-[3.6cqw] font-black leading-none",
          colors.header,
        )}
      >
        Together, CLRUNNERS!
      </span>
      <Icons.cardPaperA
        className={cn("absolute rotate-[25deg]", colors.paper, layout.paperA)}
      />
      <Icons.cardPaperB
        className={cn("absolute rotate-[-20deg] text-white", layout.paperB)}
      />
      <Icons.cardPaperC
        className={cn("absolute rotate-[-15deg] text-white", layout.paperC)}
      />
      {character.lines[ratio].map(lineClassName => (
        <span
          key={lineClassName}
          className={cn(
            "absolute h-[1.11cqw] rounded-full",
            colors.line,
            lineClassName,
          )}
        />
      ))}
      <Icons.cardWave
        className={cn("absolute inset-x-0 w-full", colors.wave, layout.wave)}
      />
      <img
        src={character.images[colorIndex]}
        alt=""
        className={cn("absolute", character.image[ratio])}
      />
      <div className={cn("absolute inset-x-0", layout.figures)}>
        <p
          className={cn(
            "text-center font-card-noto text-[3.33cqw] font-black leading-none",
            colors.tag,
          )}
        >
          {character.label}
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
    </div>
  );
};
