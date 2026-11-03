// 공유 시트(인스타 · 카톡 등)를 띄우고, 지원하지 않는 브라우저면 링크를 복사한다
export const shareUrl = async (
  url: string,
  title?: string,
): Promise<"shared" | "copied"> => {
  if (navigator.share) {
    await navigator.share({ url, title }).catch(() => undefined);
    return "shared";
  }
  await navigator.clipboard.writeText(url);
  return "copied";
};

// 이미지 파일을 OS 공유 시트(카톡 등)로 보낸다. 파일 공유를 못 하는 브라우저면 "unsupported"
export const shareImageFile = async (
  file: File,
): Promise<"shared" | "unsupported"> => {
  if (!navigator.canShare?.({ files: [file] })) return "unsupported";
  await navigator.share({ files: [file] }).catch(() => undefined);
  return "shared";
};

export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
};
