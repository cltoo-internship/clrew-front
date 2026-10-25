"use client";

import { useEffect } from "react";

import NotFound from "@/components/not-found";
import { CLIENT_ERROR_BOUNDARY_LOG_HEADER } from "@/constants/error-log";

// ==========================
// 클라이언트 에러 핸들링 정리
// ==========================
// - 런타임 JS 에러 / unhandled promise rejection → components/global-error-listener.tsx
// - 렌더링 중 컴포넌트 오류 (throw 등) → 이 파일 (Next.js app/error.tsx)
// - 서버 컴포넌트 렌더링 에러 → 클라이언트에서 감지 불가. 서버 로그로 확인.
// 둘 다 프론트 내부 /api/error-log 로만 보낸다 (백엔드로 보내지 않음: 노이즈 격리 + 백엔드 장애 시에도 기록).

export default function ErrorPage({
  error,
}: {
  error: Error;
  reset: () => void;
}) {
  useEffect(() => {
    fetch("/api/error-log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: CLIENT_ERROR_BOUNDARY_LOG_HEADER,
        message: error.message,
        stack: error.stack,
        source: "error.tsx",
        time: new Date().toISOString(),
      }),
    }).catch(err => {
      console.error("클라이언트 렌더링 오류 전송 실패:", err);
    });
  }, [error]);

  return <NotFound />;
}
