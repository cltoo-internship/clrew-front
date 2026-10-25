import { execSync } from "child_process";
import { copyFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

/*
 * 백엔드 OpenAPI 스펙(${NEXT_PUBLIC_API_URL}${NEXT_PUBLIC_SWAGGER_ENDPOINT}) → public/generated/types/api.d.ts
 * predev / prebuild 에서 자동 실행된다 (bun gen).
 *
 * 백엔드가 꺼져 있어도 프론트만 띄울 수 있게, 생성에 실패하면
 *   - 기존 api.d.ts 가 있으면 그대로 두고
 *   - 없으면 lib/api-types.placeholder.d.ts (헬스체크·공통 응답 봉투만 있는 최소 스키마) 를 복사한다.
 * 실제 API 를 붙일 때는 반드시 백엔드를 띄우고 다시 `bun gen` 해서 진짜 타입을 받는다.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const swaggerEndpoint = process.env.NEXT_PUBLIC_SWAGGER_ENDPOINT ?? "/v3/api-docs";
const outputPath = "./public/generated/types/api.d.ts";
const placeholderPath = "./lib/api-types.placeholder.d.ts";

const useFallback = reason => {
  if (existsSync(outputPath)) {
    console.warn(`[gen] ${reason} 기존 ${outputPath} 를 그대로 사용합니다.`);
    return;
  }
  mkdirSync(path.dirname(outputPath), { recursive: true });
  copyFileSync(placeholderPath, outputPath);
  console.warn(
    `[gen] ${reason} placeholder 스키마를 ${outputPath} 로 복사했습니다. 백엔드를 띄운 뒤 다시 'bun gen' 하세요.`,
  );
};

if (!apiUrl) {
  useFallback("NEXT_PUBLIC_API_URL 이 없습니다 (.env 확인).");
  process.exit(0);
}

const command = `openapi-typescript ${apiUrl}${swaggerEndpoint} --output ${outputPath}`;

try {
  execSync(command, { stdio: "inherit" });
} catch (error) {
  useFallback(`OpenAPI 스펙 생성 실패 (${apiUrl}${swaggerEndpoint} 접속 불가?).`);
}
