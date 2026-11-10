import { CardRecordSticker } from "@/components/challenge/card/card-record-sticker";
import { CardStickerLayer } from "@/components/challenge/card/card-sticker-layer";
import { CertificationCardRatio } from "@/core/challenge/enums";
import { CertificationCardData } from "@/core/challenge/types";
import { cn } from "@/util/other-utils";

// 사진, 기록, 스티커는 9:16 무대에 두고 4:5 는 무대의 가운데만 보여 준다
const STAGE_CLASS_NAMES = {
  STORY: "inset-0",
  FEED: "inset-x-0 top-[-21.11%] h-[142.22%]",
};

export const PhotoCardBrand = () => (
  <span className="pointer-events-none absolute left-[5.76cqw] top-[5.76cqw] whitespace-nowrap font-card-noto text-[3.5cqw] font-black leading-none text-white">
    Together, CLRUNNERS!
  </span>
);

interface PhotoTemplateProps {
  certification: CertificationCardData;
  ratio: CertificationCardRatio;
}

export const PhotoTemplate = ({ certification, ratio }: PhotoTemplateProps) => {
  const { imageUrl, card } = certification;

  return (
    <div className="relative size-full bg-gray-950">
      <div className={cn("absolute", STAGE_CLASS_NAMES[ratio])}>
        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <CardStickerLayer
          stickers={card.stickers}
          runDate={certification.runDate}
        />
        {card.record && (
          <CardRecordSticker record={card.record} data={certification} />
        )}
      </div>
      <PhotoCardBrand />
    </div>
  );
};
