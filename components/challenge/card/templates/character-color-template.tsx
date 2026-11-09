import {
  CharacterFigures,
  CharacterFiguresColors,
} from "@/components/challenge/card/templates/character-figures";
import { Icons } from "@/components/icons";
import { CertificationCardRatio } from "@/core/challenge/enums";
import { CardTemplateProps } from "@/core/challenge/types";
import { getDistanceSizeStep } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

// 위치와 크기는 시안 카드 너비(243px) 기준 cqw 다 (px ÷ 243 × 100)
const IMAGE_DIRECTORY = "/images/challenge/card/character-color";

// 다른 템플릿과 같은 자리·크기의 머리글이다
const SLOGAN_CLASS_NAME =
  "absolute left-[6.48cqw] top-[7.48cqw] whitespace-nowrap font-card-noto text-[3.6cqw] font-black leading-none";

const TEXT_CLASS_NAME =
  "absolute whitespace-nowrap font-card-noto leading-[normal]";

type ByRatio<T> = Record<CertificationCardRatio, T>;

// 종이 조각은 시안 크기 그대로라 모양마다 너비·각도가 정해져 있다
const PAPERS = {
  A: { Icon: Icons.cardPaperA, className: "w-[6.76cqw] rotate-[25deg]" },
  B: { Icon: Icons.cardPaperB, className: "w-[7.13cqw] rotate-[-20deg]" },
  C: { Icon: Icons.cardPaperC, className: "w-[5.19cqw] rotate-[-15deg]" },
};

interface Paper {
  shape: keyof typeof PAPERS;
  // 색과 위치
  className: string;
}

interface Art {
  src: string;
  // 위치, 너비, 각도. 높이는 그림 비율대로 정해진다
  className: string;
}

const PaperPiece = ({ shape, className }: Paper) => {
  const { Icon, className: shapeClassName } = PAPERS[shape];

  return <Icon className={cn("absolute", shapeClassName, className)} />;
};

// 띠·바닥·큰 캐릭터는 카드보다 넓어 잘려 보여야 하므로 img 기본 max-width(100%)를 푼다
const ArtPiece = ({ src, className }: Art) => (
  <img src={src} alt="" className={cn("absolute max-w-none", className)} />
);

const LINE_CLASS_NAME = "absolute h-[1.11cqw] rounded-full bg-[#0b0b0b]";

interface DistanceRowStyle {
  // getDistanceSizeStep 단계별 글자 크기. 자릿수가 늘면 줄여서 한 줄에 넣는다
  sizes: string[];
  // 글자가 줄어도 줄 높이는 그대로 둬서 km 와 기준선이 흔들리지 않게 한다
  leading: string;
  unit: string;
  // 위치와 거리·km 사이 간격
  className: string;
}

const DistanceRow = ({
  distance,
  style,
}: {
  distance: string;
  style: DistanceRowStyle;
}) => (
  <div
    className={cn(
      "absolute flex items-baseline whitespace-nowrap font-card-noto font-black text-[#0b0b0b]",
      style.className,
    )}
  >
    <span
      className={cn(
        style.sizes[getDistanceSizeStep(distance)],
        style.leading,
        "skew-x-[-9.09deg] scale-y-[0.99]",
      )}
    >
      {distance}
    </span>
    <span className={cn("leading-none", style.unit)}>km</span>
  </div>
);

type DesignProps = Omit<CardTemplateProps, "colorIndex">;

// 0~3번: 배경 그림 위에 캐릭터 카드와 같은 기록 묶음을 그린다
interface Scene {
  label: string;
  card: string;
  slogan: string;
  figures: CharacterFiguresColors;
  wave?: string;
  papers: ByRatio<Paper[]>;
  arts: ByRatio<Art[]>;
}

const WAVE_TOP_CLASS_NAMES = {
  STORY: "top-[110.28cqw]",
  FEED: "top-[65.83cqw]",
};

const SCENES: Scene[] = [
  {
    label: "TODAY'S RUN",
    card: "bg-[#fee028]",
    slogan: "text-[#0b0b0b]",
    figures: {
      tag: "text-[#f874a3]",
      figure: "text-white",
      unit: "text-[#f874a3]",
    },
    papers: {
      STORY: [
        {
          shape: "A",
          className: "left-[80.37cqw] top-[20.91cqw] text-[#0b0b0b]",
        },
        {
          shape: "B",
          className: "left-[10.13cqw] top-[27.84cqw] text-[#f874a3]",
        },
      ],
      FEED: [
        {
          shape: "A",
          className: "left-[82.84cqw] top-[17.6cqw] text-[#0b0b0b]",
        },
        {
          shape: "B",
          className: "left-[9.71cqw] top-[24.94cqw] text-[#f874a3]",
        },
      ],
    },
    // 분홍 띠 위에 캐릭터, 그 위를 검정 바닥이 덮는다
    arts: {
      STORY: [
        {
          src: `${IMAGE_DIRECTORY}/running-band.svg`,
          className:
            "left-[-6.39cqw] top-[88.78cqw] w-[112.79cqw] rotate-[-12.52deg]",
        },
        {
          src: `${IMAGE_DIRECTORY}/running.svg`,
          className: "left-[20.05cqw] top-[57.78cqw] w-[54.93cqw]",
        },
        {
          src: `${IMAGE_DIRECTORY}/running-ground.svg`,
          className:
            "left-[-6.11cqw] top-[109.94cqw] w-[116.62cqw] rotate-[-12.33deg]",
        },
      ],
      FEED: [
        {
          src: `${IMAGE_DIRECTORY}/running-band.svg`,
          className:
            "left-[-2.93cqw] top-[54.26cqw] w-[107.79cqw] rotate-[-12.52deg]",
        },
        {
          src: `${IMAGE_DIRECTORY}/running.svg`,
          className: "left-[22.34cqw] top-[24.67cqw] w-[52.49cqw]",
        },
        {
          src: `${IMAGE_DIRECTORY}/running-ground.svg`,
          className:
            "left-[-2.66cqw] top-[73.66cqw] w-[111.45cqw] rotate-[-12.33deg]",
        },
      ],
    },
  },
  {
    label: "HELLO, RUNNER!",
    card: "bg-[#529cf5]",
    slogan: "text-white",
    figures: {
      tag: "text-[#0b0b0b]",
      figure: "text-[#0b0b0b]",
      unit: "text-[#0b0b0b]",
    },
    wave: "text-[#76ff14]",
    papers: {
      STORY: [
        {
          shape: "A",
          className: "left-[80.37cqw] top-[62.89cqw] text-[#fee028]",
        },
        { shape: "B", className: "left-[10.13cqw] top-[27.84cqw] text-white" },
        { shape: "C", className: "left-[12.89cqw] top-[81.55cqw] text-white" },
      ],
      FEED: [
        {
          shape: "A",
          className: "left-[83.25cqw] top-[47.2cqw] text-[#fee028]",
        },
        { shape: "B", className: "left-[9.71cqw] top-[23.3cqw] text-white" },
        { shape: "C", className: "left-[12.07cqw] top-[51.05cqw] text-white" },
      ],
    },
    // 머리띠는 캐릭터 그림과 따로 받아 조금 기울여 얹는다
    arts: {
      STORY: [
        {
          src: `${IMAGE_DIRECTORY}/hello.svg`,
          className: "left-[14.37cqw] top-[28.85cqw] w-[73.13cqw]",
        },
        {
          src: `${IMAGE_DIRECTORY}/hello-band.svg`,
          className:
            "left-[19.75cqw] top-[59.75cqw] w-[22.71cqw] rotate-[3.31deg]",
        },
      ],
      FEED: [
        {
          src: `${IMAGE_DIRECTORY}/hello.svg`,
          className: "left-[26.5cqw] top-[16.82cqw] w-[49.05cqw]",
        },
        {
          src: `${IMAGE_DIRECTORY}/hello-band.svg`,
          className:
            "left-[30.11cqw] top-[37.55cqw] w-[15.23cqw] rotate-[3.31deg]",
        },
      ],
    },
  },
  {
    label: "RUN TOGETHER",
    card: "bg-white",
    slogan: "text-[#0b0b0b]",
    figures: {
      tag: "text-[#fee028]",
      figure: "text-white",
      unit: "text-[#fee028]",
    },
    wave: "text-[#529cf5]",
    papers: {
      STORY: [
        {
          shape: "A",
          className: "left-[82.84cqw] top-[83.47cqw] text-[#76ff14]",
        },
        {
          shape: "B",
          className: "left-[8.89cqw] top-[85.04cqw] text-[#f874a3]",
        },
      ],
      FEED: [
        {
          shape: "A",
          className: "left-[84.89cqw] top-[51.32cqw] text-[#76ff14]",
        },
        {
          shape: "B",
          className: "left-[8.07cqw] top-[51.26cqw] text-[#f874a3]",
        },
      ],
    },
    arts: {
      STORY: [
        {
          src: `${IMAGE_DIRECTORY}/talk.svg`,
          className: "left-[10.77cqw] top-[27.24cqw] w-[78.1cqw]",
        },
      ],
      FEED: [
        {
          src: `${IMAGE_DIRECTORY}/talk.svg`,
          className: "left-[25.67cqw] top-[17.87cqw] w-[48.48cqw]",
        },
      ],
    },
  },
  {
    label: "TRAIL RUN",
    card: "bg-[#76ff14]",
    slogan: "text-[#0b0b0b]",
    figures: {
      tag: "text-[#c3f1ba]",
      figure: "text-white",
      unit: "text-[#76ff14]",
    },
    wave: "text-[#085e55]",
    papers: {
      STORY: [
        {
          shape: "A",
          className: "left-[82.84cqw] top-[20.09cqw] text-[#085e55]",
        },
        { shape: "C", className: "left-[9.6cqw] top-[48.62cqw] text-white" },
      ],
      FEED: [
        {
          shape: "A",
          className: "left-[83.25cqw] top-[17.6cqw] text-[#085e55]",
        },
        { shape: "C", className: "left-[9.6cqw] top-[37.07cqw] text-white" },
      ],
    },
    arts: {
      STORY: [
        {
          src: `${IMAGE_DIRECTORY}/nature.svg`,
          className: "left-[10.83cqw] top-[28.54cqw] w-[78.16cqw]",
        },
      ],
      FEED: [
        {
          src: `${IMAGE_DIRECTORY}/nature.svg`,
          className: "left-[25.45cqw] top-[16.6cqw] w-[49.36cqw]",
        },
      ],
    },
  },
];

const SceneDesign = ({
  scene,
  figures,
  ratio,
}: DesignProps & { scene: Scene }) => (
  <div className={cn("relative size-full", scene.card)}>
    <span className={cn(SLOGAN_CLASS_NAME, scene.slogan)}>
      Together, CLRUNNERS!
    </span>
    {scene.papers[ratio].map(paper => (
      <PaperPiece key={paper.shape} {...paper} />
    ))}
    {scene.arts[ratio].map(art => (
      <ArtPiece key={art.src} {...art} />
    ))}
    {scene.wave && (
      <Icons.cardWave
        className={cn(
          "absolute inset-x-0 w-full",
          scene.wave,
          WAVE_TOP_CLASS_NAMES[ratio],
        )}
      />
    )}
    <CharacterFigures
      figures={figures}
      ratio={ratio}
      label={scene.label}
      colors={scene.figures}
    />
  </div>
);

// 4번: 위쪽에 큰 숫자, 오른쪽 아래에 잘린 큰 캐릭터
const BIG_NUMBER_DISTANCE: DistanceRowStyle = {
  sizes: ["text-[32.92cqw]", "text-[27cqw]", "text-[22cqw]", "text-[18.5cqw]"],
  leading: "leading-[32.92cqw]",
  unit: "text-[9.88cqw]",
  className: "left-[3.25cqw] top-[25.91cqw] gap-[5.39cqw]",
};

const BIG_NUMBER_LAYOUTS: ByRatio<{
  papers: Paper[];
  lines: string[];
  runner: string;
}> = {
  STORY: {
    papers: [
      { shape: "A", className: "left-[10.82cqw] top-[95.81cqw] text-white" },
      {
        shape: "B",
        className: "left-[85.02cqw] top-[72.71cqw] text-[#0b0b0b]",
      },
    ],
    lines: [
      "left-[6.85cqw] top-[122.89cqw] w-[11.3cqw]",
      "left-[9.73cqw] top-[127.02cqw] w-[8.52cqw]",
      "left-[12.61cqw] top-[131.55cqw] w-[5.74cqw]",
    ],
    runner: "left-[12.35cqw] top-[78.19cqw] w-[114.73cqw]",
  },
  FEED: {
    papers: [
      { shape: "A", className: "left-[85.72cqw] top-[62.83cqw] text-white" },
      {
        shape: "B",
        className: "left-[17.12cqw] top-[106.36cqw] text-[#0b0b0b]",
      },
    ],
    lines: [
      "left-[6.85cqw] top-[87.43cqw] w-[11.3cqw]",
      "left-[9.73cqw] top-[91.54cqw] w-[8.52cqw]",
      "left-[12.61cqw] top-[96.07cqw] w-[5.74cqw]",
    ],
    runner: "left-[33.74cqw] top-[73.25cqw] w-[70.86cqw]",
  },
};

const BigNumberDesign = ({ figures, ratio }: DesignProps) => {
  const layout = BIG_NUMBER_LAYOUTS[ratio];

  return (
    <div className="relative size-full bg-[#ff9000]">
      <span className={cn(SLOGAN_CLASS_NAME, "text-[#0b0b0b]")}>
        Together, CLRUNNERS!
      </span>
      <span
        className={cn(
          TEXT_CLASS_NAME,
          "left-[6.58cqw] top-[20.58cqw] text-[3.33cqw] font-black text-white",
        )}
      >
        TODAY&apos;S RUN
      </span>
      <DistanceRow distance={figures.distance} style={BIG_NUMBER_DISTANCE} />
      <p
        className={cn(
          TEXT_CLASS_NAME,
          "left-[6.58cqw] top-[63.37cqw] whitespace-pre text-[5.37cqw] font-bold text-[#0b0b0b]",
        )}
      >
        {`${figures.clock}  ·  ${figures.pace}/km`}
      </p>
      {layout.lines.map(lineClassName => (
        <span
          key={lineClassName}
          className={cn(LINE_CLASS_NAME, lineClassName)}
        />
      ))}
      {layout.papers.map(paper => (
        <PaperPiece key={paper.shape} {...paper} />
      ))}
      <ArtPiece
        src={`${IMAGE_DIRECTORY}/runner.svg`}
        className={layout.runner}
      />
    </div>
  );
};

// 5번: 기록증(영수증). 시안의 "NO.0047" 은 내려오는 값이 없어 그리지 않는다
const RECEIPT_DISTANCE: DistanceRowStyle = {
  sizes: [
    "text-[24.26cqw]",
    "text-[21.5cqw]",
    "text-[17.5cqw]",
    "text-[14.8cqw]",
  ],
  leading: "leading-[24.26cqw]",
  unit: "text-[8.33cqw]",
  className: "left-[12.71cqw] top-[28.93cqw] gap-[4.2cqw]",
};

const RECEIPT_LINE_CLASS_NAME = "absolute left-[9.88cqw] w-[80.25cqw]";

// 9:16 은 TIME·AVG PACE·DATE 를 세로로, 4:5 는 TIME·AVG PACE 를 가로 2열로 놓는다
const RECEIPT_LAYOUTS: ByRatio<{
  time: string;
  pace: string;
  date: string;
  bottomLine: string;
  slogan: string;
  arts: Art[];
}> = {
  STORY: {
    time: "left-[9.88cqw] top-[64.2cqw]",
    pace: "left-[9.88cqw] top-[82.3cqw]",
    date: "left-[9.88cqw] top-[100.41cqw]",
    bottomLine: "top-[119.75cqw]",
    slogan: "top-[163.79cqw]",
    arts: [
      {
        src: `${IMAGE_DIRECTORY}/receipt-runner.svg`,
        className: "left-[41.56cqw] top-[136.62cqw] w-[30.96cqw]",
      },
      {
        src: `${IMAGE_DIRECTORY}/receipt-hi.svg`,
        className: "left-[55.2cqw] top-[127.56cqw] w-[35.76cqw]",
      },
      {
        src: `${IMAGE_DIRECTORY}/hello-band.svg`,
        className:
          "left-[51.28cqw] top-[145.66cqw] w-[13.3cqw] rotate-[3.31deg]",
      },
    ],
  },
  FEED: {
    time: "left-[9.88cqw] top-[62.55cqw]",
    pace: "left-[50.21cqw] top-[62.55cqw]",
    date: "left-[9.88cqw] top-[80.66cqw]",
    bottomLine: "top-[97.53cqw]",
    slogan: "top-[111.11cqw]",
    arts: [
      {
        src: `${IMAGE_DIRECTORY}/hello.svg`,
        className: "left-[70.5cqw] top-[99.51cqw] w-[21.02cqw]",
      },
      {
        src: `${IMAGE_DIRECTORY}/hello-band.svg`,
        className:
          "left-[72.05cqw] top-[108.39cqw] w-[6.53cqw] rotate-[3.31deg]",
      },
    ],
  },
};

interface ReceiptFigureProps {
  label: string;
  value: string;
  className: string;
}

const ReceiptFigure = ({ label, value, className }: ReceiptFigureProps) => (
  <div className={cn(TEXT_CLASS_NAME, className)}>
    <p className="text-[3.7cqw] font-bold text-[#6b6b6b]">{label}</p>
    <p className="mt-[-0.42cqw] text-[7.41cqw] font-black text-[#0b0b0b]">
      {value}
    </p>
  </div>
);

const ReceiptDesign = ({ figures, ratio }: DesignProps) => {
  const layout = RECEIPT_LAYOUTS[ratio];

  return (
    <div className="relative size-full bg-white">
      <div className="absolute inset-[4.12cqw] rounded-[1.65cqw] border-[0.62cqw] border-[#0b0b0b]" />
      <span
        className={cn(
          TEXT_CLASS_NAME,
          "left-[9.88cqw] top-[9.88cqw] text-[4.94cqw] font-black text-[#0b0b0b]",
        )}
      >
        TODAY&apos;S RUN
      </span>
      <img
        src={`${IMAGE_DIRECTORY}/receipt-line.svg`}
        alt=""
        className={cn(RECEIPT_LINE_CLASS_NAME, "top-[19.34cqw]")}
      />
      <div className="absolute left-[9.88cqw] top-[25.51cqw] h-[31.28cqw] w-[80.25cqw] rounded-[1.65cqw] bg-[#76ff14]" />
      <DistanceRow distance={figures.distance} style={RECEIPT_DISTANCE} />
      <ReceiptFigure
        label="TIME"
        value={figures.clock}
        className={layout.time}
      />
      <ReceiptFigure
        label="AVG PACE"
        value={`${figures.pace}/km`}
        className={layout.pace}
      />
      <ReceiptFigure
        label="DATE"
        value={figures.date}
        className={layout.date}
      />
      <img
        src={`${IMAGE_DIRECTORY}/receipt-line.svg`}
        alt=""
        className={cn(RECEIPT_LINE_CLASS_NAME, layout.bottomLine)}
      />
      {layout.arts.map(art => (
        <ArtPiece key={art.src} {...art} />
      ))}
      <span
        className={cn(
          TEXT_CLASS_NAME,
          "left-[9.88cqw] text-[3.7cqw] font-black text-[#0b0b0b]",
          layout.slogan,
        )}
      >
        Together, CLRUNNERS!
      </span>
    </div>
  );
};

// 6번: 노랑 말풍선에 거리, 주황 말풍선에 시간·페이스
const SPEECH_BUBBLE_DISTANCE_STYLE = {
  sizes: ["text-[21.4cqw]", "text-[17.2cqw]", "text-[14cqw]", "text-[11.8cqw]"],
  leading: "leading-[21.4cqw]",
  unit: "text-[7.41cqw]",
};

const SPEECH_BUBBLE_LAYOUTS: ByRatio<{
  distanceBubble: string;
  distance: DistanceRowStyle;
  // 주황 말풍선은 비율마다 가로세로 비가 달라 그림을 따로 둔다
  clockBubble: Art;
  clock: string;
  duo: string;
}> = {
  STORY: {
    distanceBubble: "left-[9.88cqw] top-[37.44cqw] w-[75.06cqw]",
    distance: {
      ...SPEECH_BUBBLE_DISTANCE_STYLE,
      className: "left-[17.08cqw] top-[42.47cqw] gap-[3.83cqw]",
    },
    clockBubble: {
      src: `${IMAGE_DIRECTORY}/bubble-time-story.svg`,
      className: "left-[27.16cqw] top-[77.37cqw] w-[61.73cqw]",
    },
    clock: "top-[83.13cqw]",
    duo: "left-[8.23cqw] top-[108.64cqw] w-[83.48cqw]",
  },
  FEED: {
    distanceBubble: "left-[5.35cqw] top-[20.56cqw] w-[69.86cqw]",
    distance: {
      ...SPEECH_BUBBLE_DISTANCE_STYLE,
      className: "left-[10.49cqw] top-[26.01cqw] gap-[3.83cqw]",
    },
    clockBubble: {
      src: `${IMAGE_DIRECTORY}/bubble-time-feed.svg`,
      className: "left-[28.4cqw] top-[60.45cqw] w-[59.25cqw]",
    },
    clock: "top-[66.26cqw]",
    duo: "left-[25.02cqw] top-[89.91cqw] w-[49.92cqw]",
  },
};

const SpeechBubbleDesign = ({ figures, ratio }: DesignProps) => {
  const layout = SPEECH_BUBBLE_LAYOUTS[ratio];

  return (
    <div className="relative size-full bg-[#76ff14]">
      <span className={cn(SLOGAN_CLASS_NAME, "text-[#0b0b0b]")}>
        Together, CLRUNNERS!
      </span>
      <span
        className={cn(
          TEXT_CLASS_NAME,
          "left-[6.58cqw] top-[13.99cqw] text-[3.7cqw] font-black text-[#0b0b0b]",
        )}
      >
        RUN TOGETHER
      </span>
      <ArtPiece
        src={`${IMAGE_DIRECTORY}/bubble-distance.svg`}
        className={layout.distanceBubble}
      />
      <DistanceRow distance={figures.distance} style={layout.distance} />
      <ArtPiece {...layout.clockBubble} />
      <p
        className={cn(
          TEXT_CLASS_NAME,
          "left-[30.04cqw] whitespace-pre text-[5.37cqw] font-bold text-[#0b0b0b]",
          layout.clock,
        )}
      >
        {`${figures.clock}  ·  ${figures.pace}/km`}
      </p>
      <ArtPiece src={`${IMAGE_DIRECTORY}/duo.svg`} className={layout.duo} />
    </div>
  );
};

// colorIndex 는 DB 에 저장되므로 순서를 바꾸지 않는다. 개수는 CertificationTemplateTypes.CHARACTER_COLOR.colorCount(7)와 같다
// 0 러닝·옐로, 1 인사·블루, 2 대화·함께, 3 자연·트레일 (SCENES 순서), 4 숫자강조·오렌지, 5 기록증, 6 말풍선
export const CharacterColorTemplate = ({
  figures,
  ratio,
  colorIndex,
}: CardTemplateProps) => {
  switch (colorIndex) {
    case 4:
      return <BigNumberDesign figures={figures} ratio={ratio} />;
    case 5:
      return <ReceiptDesign figures={figures} ratio={ratio} />;
    case 6:
      return <SpeechBubbleDesign figures={figures} ratio={ratio} />;
    default:
      return (
        <SceneDesign
          scene={SCENES[colorIndex]}
          figures={figures}
          ratio={ratio}
        />
      );
  }
};
