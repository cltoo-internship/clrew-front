"use client";

import { useEffect } from "react";

import NotFound from "@/components/not-found";
import { CLIENT_ERROR_BOUNDARY_LOG_HEADER } from "@/constants/error-log";

const ErrorPage = ({ error }: { error: Error; reset: () => void }) => {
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
};

export default ErrorPage;
