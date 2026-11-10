import { CardRecordColor } from "@/core/challenge/enums";
import { DATE_STICKERS, DateStickerKey } from "@/core/challenge/stickers";
import { getCardDateFigures } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

interface DateStyleProps {
  figures: ReturnType<typeof getCardDateFigures>;
  color: CardRecordColor;
}

const LABEL_CLASS_NAME =
  "text-[1.66cqw] font-medium leading-none tracking-[-0.12cqw] text-[#b5b5b5]";

const BigDate = ({ figures, color }: DateStyleProps) => (
  <div className="text-center">
    <p
      className={cn(
        "font-card-anton text-[22cqw] leading-none tracking-[-0.2cqw]",
        color === "WHITE" ? "text-white" : "text-gray-950",
      )}
    >
      {figures.monthDay}
    </p>
    <p className="mt-[2.19cqw] font-card-inter text-[2.21cqw] font-bold leading-[1.15] tracking-[0.88cqw] text-gray-500">
      {figures.weekdayEn}
    </p>
    <p
      className={cn(
        "mt-[1.87cqw] whitespace-pre font-card-inter text-[2.35cqw] font-bold leading-[1.15]",
        color === "WHITE" ? "text-white" : "text-gray-800",
      )}
    >
      {`${figures.year}  ·  TODAY'S RUN`}
    </p>
  </div>
);

const TaggedDate = ({ figures, color }: DateStyleProps) => (
  <div
    className={cn(
      "font-card-noto",
      color === "WHITE" ? "text-white" : "text-[#0b0b0b]",
    )}
  >
    <p className="text-center text-[1.7cqw] font-black leading-none">
      TODAY&apos;S RUN
    </p>
    <div className="mt-[0.83cqw] flex items-baseline justify-center gap-[1.66cqw] font-black leading-none">
      <span className="skew-x-[-9.09deg] scale-y-[0.99] text-[16.29cqw]">
        {figures.monthDay}
      </span>
      <span className="text-[6.2cqw]">{figures.weekdayEnShort}</span>
    </div>
    <p className="mt-[1.51cqw] whitespace-pre text-center text-[3.61cqw] font-bold leading-none">
      {`${figures.year}  ·  ${figures.weekdayEn}`}
    </p>
  </div>
);

const LabeledDate = ({ figures, color }: DateStyleProps) => (
  <div
    className={cn(
      "font-card-noto",
      color === "WHITE" ? "text-white" : "text-[#0b0b0b]",
    )}
  >
    <p className="ml-[0.67cqw] skew-x-[-9.09deg] scale-y-[0.99] text-[16.29cqw] font-black leading-none">
      {figures.monthDay}
    </p>
    <p className={cn("mt-[0.78cqw] font-sans", LABEL_CLASS_NAME)}>날짜</p>
    <p className="mt-[1.68cqw] whitespace-pre text-[3.61cqw] font-bold leading-none">
      {`${figures.year}  ·  ${figures.weekdayKo}`}
    </p>
    <div className={cn("mt-[1.49cqw] flex font-sans", LABEL_CLASS_NAME)}>
      <span className="w-[15.2cqw]">연도</span>
      <span>요일</span>
    </div>
  </div>
);

const DATE_STYLES = [BigDate, TaggedDate, LabeledDate];

interface CardDateContentProps {
  stickerKey: DateStickerKey;
  runDate: string;
}

// 날짜는 저장하지 않고 인증한 러닝 날짜로 그린다. 크기는 시안의 스티커 시트 기준 cqw 다
export const CardDateContent = ({
  stickerKey,
  runDate,
}: CardDateContentProps) => {
  const { style, color } = DATE_STICKERS[stickerKey];
  const DateStyle = DATE_STYLES[style - 1];

  return <DateStyle figures={getCardDateFigures(runDate)} color={color} />;
};
