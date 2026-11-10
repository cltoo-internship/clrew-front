import { execSync } from "child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

/*
 * 백엔드 OpenAPI 스펙 → public/generated/types/api.d.ts
 * predev / prebuild 에서 자동 실행된다 (bun gen).
 *
 * 생성 소스 우선순위:
 *   1. 백엔드(${NEXT_PUBLIC_API_URL}${NEXT_PUBLIC_SWAGGER_ENDPOINT}) 접속 성공
 *      → 스펙을 openapi/api-docs.json 으로 저장하고 그 파일에서 api.d.ts 를 생성한다.
 *   2. 백엔드 접속 실패 + 스냅샷 있음 → 스냅샷으로 api.d.ts 생성 (CI 가 타는 경로).
 *   3. 스냅샷도 없음 → lib/api-types.placeholder.d.ts (헬스체크·공통 응답 봉투만) 복사.
 *
 * api.d.ts 는 gitignore 대상인 생성물이고, 커밋되는 진실의 원천은 openapi/api-docs.json 이다.
 * CI 러너에는 백엔드가 없으므로 이 스냅샷이 커밋돼 있어야 진짜 타입으로 타입체크·빌드가 돈다.
 * 백엔드 API 를 바꿨으면 백엔드를 띄우고 `bun gen` 한 뒤 바뀐 스냅샷을 같은 PR 에 커밋한다.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
const swaggerEndpoint = process.env.NEXT_PUBLIC_SWAGGER_ENDPOINT ?? "/v3/api-docs";
const outputPath = "./public/generated/types/api.d.ts";
const snapshotPath = "./openapi/api-docs.json";
const placeholderPath = "./lib/api-types.placeholder.d.ts";
const fetchTimeoutMs = 10_000;

/*
 * 객체 키만 재귀적으로 정렬한다. springdoc 응답은 리플렉션 기반이라 재시작하면 키 순서가
 * 달라질 수 있고, 그대로 저장하면 API 가 안 바뀌어도 스냅샷 diff 가 생겨 "diff = API 변경"
 * 신호가 망가진다. 배열은 enum·required·parameters 처럼 순서가 의미를 가지므로 건드리지 않는다.
 */
const sortObjectKeys = value => {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map(key => [key, sortObjectKeys(value[key])]),
  );
};

const generateFrom = source => {
  mkdirSync(path.dirname(outputPath), { recursive: true });
  execSync(`openapi-typescript "${source}" --output "${outputPath}"`, { stdio: "inherit" });
};

/*
 * springdoc 원본은 한 줄 minified JSON 이다. 그대로 커밋하면 70KB 가 한 줄이라
 * diff 와 머지 충돌을 읽을 수 없으므로 2-space pretty-print 로 저장한다.
 */
const writeSnapshot = spec => {
  mkdirSync(path.dirname(snapshotPath), { recursive: true });
  writeFileSync(snapshotPath, `${JSON.stringify(sortObjectKeys(spec), null, 2)}\n`);
};

const usePlaceholder = reason => {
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

// 1순위: 백엔드에서 스펙을 받아 스냅샷을 갱신한다.
let generatedFromBackend = false;

if (apiUrl) {
  const specUrl = `${apiUrl}${swaggerEndpoint}`;
  let spec = null;

  try {
    const response = await fetch(specUrl, { signal: AbortSignal.timeout(fetchTimeoutMs) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    spec = await response.json();
  } catch (error) {
    console.warn(`[gen] 백엔드 스펙(${specUrl}) 접속 실패 (${error.message}).`);
  }

  if (spec) {
    writeSnapshot(spec);
    console.log(`[gen] 백엔드 스펙을 ${snapshotPath} 에 갱신했습니다. 변경이 있으면 같은 PR 에 커밋하세요.`);
    // 여기서 생성이 실패하면 스펙 자체가 깨진 것이므로 placeholder 로 숨기지 않고 그대로 실패시킨다.
    generateFrom(snapshotPath);
    generatedFromBackend = true;
  }
} else {
  console.warn("[gen] NEXT_PUBLIC_API_URL 이 없습니다 (.env 확인).");
}

if (!generatedFromBackend) {
  if (existsSync(snapshotPath)) {
    // 2순위. 스냅샷이 깨져 있으면 placeholder 로 조용히 떨어지지 않고 실패시킨다 —
    // 조용한 placeholder 대체가 CI 가 빈 스키마로 타입체크하던 원인이었다.
    console.warn(`[gen] 커밋된 스냅샷 ${snapshotPath} 으로 생성합니다.`);
    generateFrom(snapshotPath);
  } else {
    // 3순위.
    usePlaceholder("커밋된 스냅샷도 없습니다.");
  }
}
