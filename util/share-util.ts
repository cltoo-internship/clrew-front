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
