import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  // tsconfig 의 jsx: "preserve" 는 Next.js 요구값이라 그대로 두고, 테스트에서만 JSX 를 변환하게 한다.
  // vitest 4(rolldown-vite)는 esbuild 대신 oxc 로 변환하므로 oxc 옵션을 쓴다.
  // (없으면 JSX 를 쓰는 테스트가 "Failed to parse source for import analysis" 로 파싱 단계에서 실패한다)
  oxc: {
    jsx: {
      runtime: "automatic",
    },
  },
  test: {
    // Bun에서 jsdom(esm) require 이슈를 피하기 위해 happy-dom 사용
    environment: "happy-dom",
    setupFiles: ["./vitest.setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(rootDir),
    },
  },
});
