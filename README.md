# creative-tour-front-boilerplate

> Next.js 14 (App Router) + TypeScript + Tailwind + next-intl 프론트 보일러플레이트. 도메인·로그인 없이 공통 골격만 들어 있다.
> 백엔드 짝은 `creative-tour-api-boilerplate` (Spring Boot, `http://localhost:8080`).

## 무엇이 들어 있나

| 영역 | 내용 | 위치 |
| --- | --- | --- |
| API 호출 | `typeSafeGet/Post/Put/Patch/Delete` (백엔드 OpenAPI → `api.d.ts` 타입으로 경로·응답 타입 보장), 도메인별 Agent 예시 | `lib/agent/`, `lib/agent/wrapper/common/common-agent.ts` |
| 타입 생성 | `bun gen` 이 백엔드 `/v3/api-docs` → 스냅샷 `openapi/api-docs.json`(커밋됨) → `public/generated/types/api.d.ts`(gitignore) 생성. 백엔드가 없으면 스냅샷으로, 스냅샷도 없으면 placeholder 로 대체 | `lib/generate-api-types.mjs`, `openapi/api-docs.json`, `lib/api-types.placeholder.d.ts` |
| 에러 처리 | `handleApiErrorToast` (서버 문구·필드별 문구 → warning 토스트), `ApiRequestError` | `util/error-utils.ts` |
| 전역 에러 수집 | 렌더링 오류(`error.tsx`) · 런타임/Promise 오류(`global-error-listener.tsx`) → `/api/error-log` (console.error → 서버 로그) | `app/[locale]/error.tsx`, `components/global-error-listener.tsx`, `app/[locale]/api/error-log/route.ts` |
| i18n | `ko`/`en`, locale prefix 라우팅(`/ko/...`), `X-Creative-Tour-Language` 대신 `Accept-Language` 를 API 에 전달 | `localization/`, `middleware.ts` |
| 디자인 토큰 | screens(mobile/tablet/container/desktop), 색(blue/gray/green/purple/red/yellow 50~950), 시맨틱 폰트(`text-title-bold-16` …), radius | `tailwind.config.ts`, `app/[locale]/globals.css` |
| UI 프리미티브 | `Button`, `Input`, `Label`, `Text`, `Toast`/`Toaster`, `Skeleton`, `Loading`, `NotFound`, `Icons` | `components/`, `components/ui/` |
| 상태/프로바이더 | TanStack Query(기본은 agent 훅 패턴, Query 는 요청 시만), Recoil(전역 로딩) | `providers/`, `recoil/` |
| 유틸/훅 | `cn`, enum(`EnumObject`) 유틸, 모듈(label/value/link) 유틸, 날짜, 세션/로컬스토리지, `useToast`, `useMediaQuery`, `useClickOutside`, `useFlashToast`, `useIsFirstRender` | `util/`, `hooks/` |
| 화면 골격 | `(public)/` 클라이언트(헤더/푸터 + 헬스체크 홈), `dashboard/` 관리자(사이드바) | `app/[locale]/` |
| 테스트 | vitest + testing-library (happy-dom) 예시 | `util/__tests__`, `hooks/__tests__` |

들어 있지 않은 것: 로그인/토큰/소셜 로그인, 회원·상품·예약·결제 등 모든 도메인, 토스페이먼츠, 본인인증(PASS), 구글맵, GA/GTM/픽셀, 대기열, 웹뷰 브릿지, 리치 에디터(tiptap), Mantine 그리드, 커스텀 폰트 파일.

## 기술 스택 (creative-tour-front 와 동일 버전)

- Next.js ~14.2.17 / React ^18.3.1 / TypeScript ^5.6.3 / Node 22 / Bun
- Tailwind ^3.4.14 (+ tailwindcss-animate, typography, tailwind-merge, cva), Radix UI, lucide-react
- next-intl ^3.9.5, TanStack Query ^5.59, Recoil ^0.7.7, Formik ^2.4.6 + yup, react-hook-form + zod
- openapi-typescript ^7.4.2, vitest ^4.0.15, ESLint 9 (flat config) + Prettier 3.0.3

## 시작하기

```bash
cp .env.example .env          # NEXT_PUBLIC_API_URL 등 확인
bun install
bun dev                       # predev 에서 bun gen 실행 → http://localhost:3000
```

- 백엔드(`creative-tour-api-boilerplate`)를 8080 에 띄우면 `bun gen` 이 진짜 API 타입을 받아온다.
- 백엔드를 띄우고 `bun gen` 하면 `openapi/api-docs.json`(커밋되는 스펙 스냅샷)도 함께 갱신된다. 스펙이 바뀌면 git diff 에 나타나므로 **같은 PR 에 커밋한다** — CI 러너에는 백엔드가 없어 이 스냅샷이 유일한 타입 소스다.
- 백엔드가 없으면 커밋된 스냅샷으로 타입을 생성한다. 스냅샷도 없는 신규 클론에서만 `lib/api-types.placeholder.d.ts`(헬스체크·공통 봉투만) 가 복사되며, 그 상태로는 실제 API 를 붙일 수 없다.
- 홈(`/ko`)의 [API 헬스체크] 버튼으로 연결을 확인한다.

```bash
bun run typecheck   # tsc --noEmit
bun run lint        # next lint
bun run test        # vitest run
bun run build       # prebuild 에서 bun gen 실행
```

## 새 도메인(화면) 추가하는 순서

1. 백엔드 API 가 준비되면 백엔드를 띄운 뒤 `bun gen` 으로 `api.d.ts` 갱신 + `openapi/api-docs.json` 커밋. 필요한 타입이 없으면 멈추고 백엔드부터.
2. `lib/agent/wrapper/{도메인}/{도메인}-agent.ts` 에 `typeSafeGet/Post/...` 로 Agent 작성.
3. `core/{도메인}/types.ts`(api.d.ts 별칭·핵심 타입), `core/{도메인}/enums.ts`(`EnumObject` 패턴) 정리.
4. `hooks/agent-query/use-{관심사}.ts` 에 호출 훅 (try/catch/finally + `handleApiErrorToast`). 테스트는 `hooks/__tests__`.
5. 화면: 클라이언트는 `app/[locale]/(public)/{도메인}/`, 관리자는 `app/[locale]/dashboard/{도메인}/`. 컴포넌트는 훅 호출 + 렌더링만.
6. 스타일은 `tailwind.config.ts` 토큰만. 버튼은 `Button`, 텍스트는 `Text`, 입력은 `Input`.

세부 규칙은 `.claude/rules/*.md` / `.cursor/rules/*.mdc` 참고.

## 에러 로그 정책

- 전역 렌더링/JS 에러 → 프론트 내부 `/api/error-log` (console.error → Vercel/서버 로그). 백엔드로 보내지 않는다.
- 비즈니스 로직과 얽혀 백엔드 로그와 같이 봐야 하는 오류만 백엔드 수집 API 를 따로 만들어 보낸다 (boilerplate 에는 없음).
