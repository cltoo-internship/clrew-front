import {
  getCardItemStyle,
  isStickerKey,
  STICKER_CATALOG,
} from "@/core/challenge/stickers";
import { CardSticker } from "@/core/challenge/types";

interface CardStickerLayerProps {
  stickers: CardSticker[];
}

// 앱에 없는 stickerKey 는 건너뛴다. 새 스티커가 추가된 뒤 옛 앱에서 열어도 카드가 깨지지 않게 한다
export const CardStickerLayer = ({ stickers }: CardStickerLayerProps) => (
  <>
    {stickers.map((sticker, index) =>
      isStickerKey(sticker.stickerKey) ? (
        <img
          key={index}
          src={STICKER_CATALOG[sticker.stickerKey].src}
          alt=""
          className="absolute w-[45cqw] max-w-none"
          style={getCardItemStyle(sticker)}
        />
      ) : null,
    )}
  </>
);
