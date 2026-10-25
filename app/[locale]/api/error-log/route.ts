import { NextRequest, NextResponse } from "next/server";
import { CLIENT_GLOBAL_ERROR_LOG_HEADER } from "@/constants/error-log";

/**
 * 전역 렌더링/JS 에러 수집용 내부 라우트 (console.error → Vercel 로그).
 *
 * [수집 정책]
 * - 여기: error.tsx, global-error-listener의 전역 에러 전용.
 *   백엔드로 보내지 않아 노이즈(브라우저 확장 등)를 격리하고,
 *   백엔드 장애 중에도 기록이 남는다.
 * - 비즈니스 로직이 얽혀 백엔드 로그(Loki)와 같이 봐야 하는 오류는
 *   CommonAgent.postClientErrorLog(/api/v1/common/client-errors)를 사용한다.
 *
 * fetch는 locale 없이 /api/error-log로 호출하고,
 * middleware가 307로 /ko/api/error-log로 보내줘서 이 핸들러에 도달한다.
 */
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
      ...rest, // 혹시 추가 필드가 있다면 같이 출력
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
