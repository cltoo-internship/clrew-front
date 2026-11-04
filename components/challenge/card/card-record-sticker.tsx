import { CardRecordColor } from "@/core/challenge/enums";
import { getCardItemStyle } from "@/core/challenge/stickers";
import {
  CardFigures,
  CardRecord,
  CertificationCardData,
} from "@/core/challenge/types";
import { getCardFigures } from "@/core/challenge/utils";
import { cn } from "@/util/other-utils";

interface RecordStyleProps {
  figures: CardFigures;
  color: CardRecordColor;
}

const BibRecord = ({ figures, color }: RecordStyleProps) => (
  <div className="text-center">
    <p
      className={cn(
        "font-card-anton text-[24.31cqw] leading-none tracking-[-0.24cqw]",
        color === "WHITE" ? "text-white" : "text-gray-950",
      )}
    >
      {figures.distance}
    </p>
    <p className="mt-[2.19cqw] font-card-inter text-[2.21cqw] font-bold leading-[1.15] tracking-[0.88cqw] text-gray-500">
      KILOMETERS
    </p>
    <p
      className={cn(
        "mt-[1.87cqw] whitespace-pre font-card-inter text-[2.35cqw] font-bold leading-[1.15]",
        color === "WHITE" ? "text-white" : "text-gray-800",
      )}
    >
      {`TIME ${figures.clock}   ·   PACE ${figures.pace}/km`}
    </p>
  </div>
);

const TodayRecord = ({ figures, color }: RecordStyleProps) => (
  <div
    className={cn(
      "font-card-noto",
      color === "WHITE" ? "text-white" : "text-[#0b0b0b]",
    )}
  >
    <p className="text-center text-[2.24cqw] font-black leading-none">
      TODAY&apos;S RUN
    </p>
    <div className="mt-[0.83cqw] flex items-baseline justify-center gap-[1.66cqw] font-black leading-none">
      <span className="skew-x-[-9.09deg] scale-y-[0.99] text-[16.29cqw]">
        {figures.distance}
      </span>
      <span className="text-[5.6cqw]">km</span>
    </div>
    <p className="mt-[1.51cqw] translate-x-[2.75cqw] whitespace-pre text-center text-[3.61cqw] font-bold leading-none">
      {`${figures.clock}  ·  ${figures.pace}/km`}
    </p>
  </div>
);

const RECORD_LABEL_CLASS_NAME =
  "text-[1.66cqw] font-medium leading-none tracking-[-0.12cqw] text-[#b5b5b5]";

const LabeledRecord = ({ figures, color }: RecordStyleProps) => (
  <div
    className={cn(
      "font-card-noto",
      color === "WHITE" ? "text-white" : "text-[#0b0b0b]",
    )}
  >
    <p className="ml-[0.67cqw] skew-x-[-9.09deg] scale-y-[0.99] text-[16.29cqw] font-black leading-none">
      {figures.distance}
    </p>
    <p className={cn("mt-[0.78cqw] font-sans", RECORD_LABEL_CLASS_NAME)}>
      킬로미터
    </p>
    <p className="mt-[1.68cqw] whitespace-pre text-[3.61cqw] font-bold leading-none">
      {`${figures.clock}  ·  ${figures.pace}/km`}
    </p>
    <div className={cn("mt-[1.49cqw] flex font-sans", RECORD_LABEL_CLASS_NAME)}>
      <span className="w-[15.2cqw]">시간</span>
      <span>페이스</span>
    </div>
  </div>
);

const PlainRecord = ({ figures, color }: RecordStyleProps) => (
  <div
    className={cn(
      "font-card-noto",
      color === "WHITE" ? "text-white" : "text-gray-950",
    )}
  >
    <div className="flex items-baseline gap-[3.5cqw] font-black leading-none">
      <span className="text-[20.81cqw]">{figures.distance}</span>
      <span className="text-[7.57cqw] text-brand-500">km</span>
    </div>
    <p className="mt-[3.13cqw] whitespace-pre text-[4.73cqw] font-bold leading-none">
      {`${figures.clock}  ·  ${figures.pace}/km  ·  ${figures.monthDay}`}
    </p>
  </div>
);

const RECORD_STYLES = [BibRecord, TodayRecord, LabeledRecord, PlainRecord];

interface CardRecordStickerProps {
  record: CardRecord;
  data: Pick<
    CertificationCardData,
    "distanceKm" | "durationSeconds" | "runDate"
  >;
}

// 값은 저장하지 않고 인증 기록으로 그린다. 크기는 시안의 스티커 시트 기준 cqw 다
export const CardRecordContent = ({ record, data }: CardRecordStickerProps) => {
  const RecordStyle = RECORD_STYLES[record.style - 1] ?? PlainRecord;

  return <RecordStyle figures={getCardFigures(data)} color={record.color} />;
};

export const CardRecordSticker = ({ record, data }: CardRecordStickerProps) => (
  <div className="absolute w-max" style={getCardItemStyle(record)}>
    <CardRecordContent record={record} data={data} />
  </div>
);
