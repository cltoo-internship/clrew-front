import { toBlob } from "html-to-image";

export const STORY_IMAGE_WIDTH = 1080;

// 화면에 보이는 요소를 PNG 로 만든다. width 는 결과 이미지 너비(px)이고 비율은 요소 그대로다.
// 요소 안 이미지가 다른 출처면 그 서버가 CORS 를 허용해야 한다. 못 읽어도 오류 없이 그 이미지만 빠진 PNG 가 나온다.
// cacheBust 는 URL 에 값을 덧붙여 S3 presigned URL 의 서명을 깨뜨리므로 쓰지 않고, 브라우저 캐시는 no-store 로 건너뛴다.
export const createElementImageBlob = async (
  node: HTMLElement,
  width: number = STORY_IMAGE_WIDTH,
): Promise<Blob> => {
  const blob = await toBlob(node, {
    pixelRatio: width / node.offsetWidth,
    fetchRequestInit: { cache: "no-store" },
  });
  if (!blob) throw new Error("element image is empty");
  return blob;
};
