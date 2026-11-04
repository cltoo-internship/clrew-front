import { toBlob } from "html-to-image";

export const STORY_IMAGE_WIDTH = 1080;

// html-to-image 는 404 만 오류로 보고하고 다른 읽기 실패는 빈 값으로 페이지 안에 캐시한다.
// 사진이 빠진 PNG 가 저장되지 않도록 먼저 읽어 보고, 못 읽으면(presigned URL 만료 403 등) 실패로 처리한다.
const assertImagesReadable = async (node: HTMLElement) => {
  const sources = new Set(
    Array.from(node.querySelectorAll("img"), img => img.currentSrc || img.src),
  );

  await Promise.all(
    Array.from(sources)
      .filter(Boolean)
      .map(async source => {
        const response = await fetch(source, { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`element image is not readable: ${response.status}`);
        }
      }),
  );
};

// 화면에 보이는 요소를 PNG 로 만든다. width 는 결과 이미지 너비(px)이고 비율은 요소 그대로다.
// 요소 안 이미지가 다른 출처면 그 서버가 CORS 를 허용해야 한다.
// cacheBust 는 URL 에 값을 덧붙여 S3 presigned URL 의 서명을 깨뜨리므로 쓰지 않고, 브라우저 캐시는 no-store 로 건너뛴다.
export const createElementImageBlob = async (
  node: HTMLElement,
  width: number = STORY_IMAGE_WIDTH,
): Promise<Blob> => {
  await assertImagesReadable(node);

  const blob = await toBlob(node, {
    pixelRatio: width / node.offsetWidth,
    fetchRequestInit: { cache: "no-store" },
  });
  if (!blob) throw new Error("element image is empty");
  return blob;
};
