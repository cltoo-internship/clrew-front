import { toBlob } from "html-to-image";

export const STORY_IMAGE_WIDTH = 1080;

// 화면에 보이는 요소를 PNG 로 만든다. width 는 결과 이미지 너비(px)이고 비율은 요소 그대로다.
// 요소 안 이미지가 다른 출처면 그 서버가 CORS 를 허용해야 한다 (아니면 실패한다)
export const createElementImageBlob = async (
  node: HTMLElement,
  width: number = STORY_IMAGE_WIDTH,
): Promise<Blob> => {
  const blob = await toBlob(node, {
    pixelRatio: width / node.offsetWidth,
    cacheBust: true,
  });
  if (!blob) throw new Error("element image is empty");
  return blob;
};
