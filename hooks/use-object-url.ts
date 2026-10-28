import { useEffect, useState } from "react";

// File 미리보기용 blob URL. 파일이 바뀌거나 언마운트되면 이전 URL 을 해제한다.
export function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return url;
}
