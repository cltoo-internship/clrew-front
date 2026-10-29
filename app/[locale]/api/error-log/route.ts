import { NextRequest, NextResponse } from "next/server";

import { CLIENT_GLOBAL_ERROR_LOG_HEADER } from "@/constants/error-log";

// 클라이언트 전역 에러를 서버 로그(console.error)로 남긴다.
// 백엔드를 거치지 않아 백엔드 장애 중에도 기록되고, 브라우저 확장 같은 노이즈가 백엔드 로그에 섞이지 않는다.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      type = "unknown",
      message = "No message provided",
      source = "unknown",
      lineno,
      colno,
      stack = "No stack trace",
      time = new Date().toISOString(),
      userName = "",
      userId = "",
      ...rest
    } = body;

    const userAgent = req.headers.get("user-agent") || "unknown";
    const referer = req.headers.get("referer") || "unknown";

    console.error({
      type,
      message,
      userId,
      userName,
      source,
      lineno,
      colno,
      stack,
      time,
      userAgent,
      referer,
      ...rest,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error(CLIENT_GLOBAL_ERROR_LOG_HEADER + " 로그 저장 실패", err);
    return NextResponse.json(
      { ok: false, error: "Failed to log error" },
      { status: 500 },
    );
  }
}
