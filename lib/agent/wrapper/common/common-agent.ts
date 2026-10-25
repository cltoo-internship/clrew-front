import { typeSafeGet } from "@/lib/agent/type-safe-agent";

/*
 * 도메인별 Agent 작성 예시. 도메인이 늘면 lib/agent/wrapper/{도메인}/{도메인}-agent.ts 로 하나씩 만든다.
 * 함수는 typeSafeGet/Post/Put/Patch/Delete 만 쓰고, 응답 타입은 api.d.ts 에서 자동 추론된다.
 */
export const CommonAgent = {
  // 백엔드 기동 확인 (clrew-api HealthPublicController)
  getHealth: () => typeSafeGet("/api/v1/public/healths"),
};
