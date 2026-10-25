"use client";

import { useEffect } from "react";

import { CLIENT_GLOBAL_ERROR_LOG_HEADER } from "@/constants/error-log";

/*
 * 전역 런타임 JS 에러(window error)·처리되지 않은 Promise 거부를 프론트 내부 /api/error-log 로 보낸다.
 * (렌더링 중 컴포넌트 오류는 app/[locale]/error.tsx 가 담당)
 * fetch 에 locale 을 붙이지 않는다. middleware 가 /ko/api/error-log 로 보내준다.
 */
const GlobalErrorListener = () => {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      fetch("/api/error-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: CLIENT_GLOBAL_ERROR_LOG_HEADER,
          message: event.message,
          source: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          stack: event.error?.stack,
          time: new Date().toISOString(),
        }),
      }).catch(() => {
        // 로그 전송 실패는 무시 (무한 루프 방지)
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      fetch("/api/error-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "unhandledrejection",
          reason: String(event.reason),
          time: new Date().toISOString(),
        }),
      }).catch(() => {
        // 로그 전송 실패는 무시
      });
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection,
      );
    };
  }, []);

  return null;
};

export default GlobalErrorListener;
