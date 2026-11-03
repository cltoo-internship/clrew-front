import { useEffect } from "react";

// 비동기로 그려지는 목록은 브라우저가 #앵커로 스크롤하지 못해서, 다 그려진 뒤(ready) 직접 옮긴다
export const useScrollToHash = (ready: boolean) => {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!ready || !id) return;
    document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, [ready]);
};
