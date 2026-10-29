"use client";

import { useEffect } from "react";

import { CLIENT_GLOBAL_ERROR_LOG_HEADER } from "@/constants/error-log";

// 렌더링 밖의 런타임 에러와 처리되지 않은 Promise 거부를 서버 로그로 보낸다.
// locale 없이 보내도 middleware 가 /ko/api/error-log 로 넘겨준다.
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
      }).catch(() => undefined);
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
      }).catch(() => undefined);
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
