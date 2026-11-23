# Clrew Front Rule

## 프로젝트 성격
- clrew 프론트다. 인증·대회·커뮤니티·챌린지가 clrew-api 와 연결돼 있고, 외부 연동(결제/지도/분석/대기열/웹뷰)은 아직 없다. 챌린지 규칙은 `.claude/rules/challenge.md`(`.cursor/rules/challenge.mdc`), 이벤트 상세 탭 · 진입 경로(`from`) 규칙은 `.claude/rules/race-detail.md`(`.cursor/rules/race-detail.mdc`) 에 있다.
- 백엔드 짝은 clrew-api (`NEXT_PUBLIC_API_URL`, 기본 `http://localhost:8080`). 응답은 항상 `{ status, message, error, data, statusFlag }` 봉투다.

## 기본 원칙
- 작업 전 관련 백엔드/프론트 프로젝트의 `.cursor/rules/*.mdc` 내용을 먼저 확인해.
- 루트의 커스터마이즈된 `tsconfig`, `tailwind.config.ts`를 확인하고 실제 정의된 alias, screens(mobile/tablet/container/desktop), spacing, radius 토큰만 사용해. 없는 값은 `rounded-[14px]`처럼 arbitrary value를 사용해. `sm`, `md` 같은 Tailwind 기본 screen 은 정의되어 있지 않아 안 먹는다.
- CSS 파일을 따로 만들지 말고 Tailwind만 사용해. 전역 토큰(CSS 변수)만 `app/[locale]/globals.css` 에 둔다.
- 피그마 export CSS/이미지는 픽셀을 그대로 박지 말고 반응형으로 조정하고, 프로젝트에 이미 있는 Tailwind 폰트 토큰(`text-title-bold-16`, `text-body-regular-14` …)을 우선 사용해.
- `any`는 웬만하면 쓰지 말고 차라리 타입 오류를 남겨. `as any`, `as never`는 가급적 쓰지 말고 타입 구조를 바로잡아. `// @ts-ignore`는 쓰지 말고 오류 위치를 그대로 드러내.
- import는 항상 `@/` 절대경로를 써.
- util 성격은 `util` 폴더의 기존 유틸을 우선 사용해 (`cn`, enum-utils, module-utils, date-util, value-util …).
- 기본적으로 로컬라이제이션은 내가 따로 요청할 때만 적용해 (문구는 한국어 기본).
- 모달은 내가 만들라고 할 때만 만들어.
- 서버 응답 양식에 없는 항목은 화면에 표시하지 마.
- 주석은 코드 자체로 직관적으로 이해하기 어려운 곳에 꼭 달고, 나머지는 판단하에 달아.
- 피그마 CSS를 반영할 때 검정 배경 버튼에 글자가 안 보이는 오류가 자주 났으니 배경/글자 대비를 꼭 확인해 (`cn` 은 시맨틱 폰트 클래스와 text-color 충돌을 막아 둔 상태).
- 커밋 메시지에는 작업 배경, 주요 변경사항, 상세 구현, 변경 유형, 영향 범위를 써줘.
- 작업 완료 후 빌드/타입체크는 내가 직접 하니까 하지 마. 나한테 하라고만 얘기해줘.

## 관리자/클라이언트 구조
- `app/[locale]/dashboard/`는 관리자, `app/[locale]/(public)/`은 클라이언트다.
- 같은 주제는 관리자/클라이언트 양쪽에 대응 구조가 있어야 한다.
- 타입과 enum은 이곳저곳에 만들지 말고 `api.d.ts`를 먼저 확인한 뒤 `core/주제/types.ts` 또는 `core/주제/enums.ts` 파일로 모아 정의해. enum 은 `util/enum-utils.ts` 의 `EnumObject` 패턴(`core/types.ts` 의 `CommonLanguageTypes` 예시)을 따른다.
- `typeSafeGet/Post/Put` 계열 함수에서는 generated 타입을 가능한 그대로 활용해.
- `api.d.ts`는 `/public/generated/types/api.d.ts`에 있어. gitignore 대상인 생성물이고, 커밋되는 진실의 원천은 `openapi/api-docs.json`(백엔드 OpenAPI 스펙 스냅샷)이다. `bun gen`(predev/prebuild)은 ① 백엔드 `/v3/api-docs` 접속 성공 → 스냅샷을 갱신하고 그 파일에서 생성 ② 접속 실패 + 스냅샷 있음 → 스냅샷으로 생성 (CI 가 타는 경로) ③ 스냅샷도 없음 → `lib/api-types.placeholder.d.ts` 복사, 순으로 동작한다. 백엔드가 갱신됐다고 하면 이 파일을 다시 리로드해서 읽어.
- 백엔드 API 를 바꿨으면 백엔드를 띄우고 `bun gen` 한 뒤 바뀐 `openapi/api-docs.json` 을 같은 PR 에 커밋해줘. CI 러너에는 백엔드가 없어서 이 스냅샷이 유일한 타입 소스다 — 스냅샷이 낡으면 CI 타입체크·빌드가 깨지거나 엉뚱하게 통과한다.
- placeholder(③, 헬스체크·공통 봉투만)까지 떨어지는 건 백엔드도 스냅샷도 없는 신규 클론뿐이다. 그 상태에서 실제 도메인 API 코드를 짜지 마 — 백엔드를 띄우고 `bun gen` 으로 진짜 타입을 받은 뒤 작업해. placeholder 파일을 직접 고쳐 타입을 흉내내지 마.
- `api.d.ts`가 최신이 아니면(필요한 타입이 없으면) 작업을 중단하고 나한테 요청해. 내가 백엔드 돌리고 `bun run dev` 해서 갱신할게.
- 백엔드를 같이 작업해서 `api.d.ts` 갱신이 예정된 경우에는 재생성 후 생길 스키마를 기준으로 코드를 짜되, 그 사이 타입 오류는 그냥 남겨둬. `as` 강제 캐스팅으로 오류를 숨기지 마.
- `openapi/api-docs.json` 을 손으로 고치지 마. 항상 백엔드에서 `bun gen` 으로 재생성한다. 스냅샷은 키 정렬 + 2-space pretty-print 로 저장되므로 diff 가 그대로 API 변경 내역이다.
- enum 파일명은 `CTxxx`처럼 짓지 말고 `enums.ts` 등 일반 이름을 사용해. 서버는 숫자값이 아니라 key string을 받는다.

## Form / Component 규칙
- CRUD 중 C, U 는 Formik 패턴(`formik.setFieldTouched()`를 `formik.setFieldValue()`보다 먼저 호출)으로 작성해.
- 렌더링 비용과 props 참조 안정성을 확인해 `React.memo`, `useMemo`, `useCallback`을 적합한 곳에만 적용한다. 모든 컴포넌트·값·함수에 일괄 적용하지 말고, 비용이 큰 계산이나 memoized 자식에 전달되는 객체·콜백처럼 실제 재렌더링 감소 효과가 있는 경우를 우선한다.
- 컴포넌트 안의 `useEffect`에 장황한 로직을 쓰지 마. 조건 분기, 스토리지 읽기/쓰기, 여러 setState, API 호출이 섞인 effect나 그에 딸린 state·핸들러는 `hooks/` 아래 공통 훅으로 빼고, 컴포넌트에는 훅 호출과 반환값만 남겨.
  - 훅 하나는 관심사 하나만 맡고(예: `useHealthCheck`), 이름에 그 관심사가 드러나게 지어.
  - 훅에는 `hooks/**/__tests__`에 테스트를 같이 둬. `renderHook` 기준으로 순수 계산·상태 전이를 검증해 (예: `hooks/__tests__/use-is-first-render.test.tsx`).
  - 같은 계산이 두 페이지에 있으면 복붙하지 말고 공통 훅(또는 순수 함수 + 얇은 훅)으로 합쳐.
- 버튼은 공통 `Button`(`components/ui/button.tsx`), 텍스트는 `Text`(`components/ui/textual.tsx`), 입력은 `Input` 을 사용해. 새 스타일은 variant 로 추가한다.
- 상위 컴포넌트에서 이미 준 CSS는 하위에서 중복 적용하지 마.
- 컴포넌트 선언은 `export default function ...`보다 `const Component = (...) => {}` 후 `export default Component` 형태를 우선해.
- 이 프로젝트에서는 `next/image` 대신 `<img />`를 사용해.
- SVG는 `components/icons.tsx` 의 `Icons` 에 모아두고 currentColor 를 쓴다. 범용 아이콘은 lucide-react 를 먼저 찾아본다.

## API / Agent 규칙
- `tanstackquery`는 내가 특별히 말하지 않는 한 쓰지 마 (QueryProvider 는 있지만 기본은 agent + useState 훅 패턴).
- API 호출은 `lib/agent/wrapper/{도메인}/{도메인}-agent.ts` 에 만들고 `type-safe-agent.ts`에 이미 만들어둔 `typeSafeGet/Post/Put/Patch/Delete` 를 사용해. 비슷한 함수를 새로 만들지 마. `lib/agent/agent.ts` 의 `requests` 를 직접 호출하지 마.
- 페이지에서 API 호출 에러는 `handleApiErrorToast`로 처리해. 화면에는 서버 문구(errorMessage·errorMessages·"Failed to fetch" 같은 원문)를 절대 내지 않고 고정 문구만 띄운다. 원인은 `logErrorSafely` 로 콘솔에만 남긴다.
  - 고정 문구는 `localization/messages/ko.json` 에 둔다. 공통은 `ApiError.unexpected`, 네트워크 실패는 `ApiError.network`, 401 은 토스트를 띄우지 않는다.
  - 상태 코드로 뜻이 정해지는 실패(로그인 400, 회원가입 409 …)는 두 번째 인자로 화면 문구를 넘긴다: `handleApiErrorToast(error, { [StatusCodes.BAD_REQUEST]: tSignIn("loginFailed") })`.
  - `showActionToast` 처럼 화면이 직접 실패 토스트를 띄울 때도 같은 방침이다 (예: `use-create-community-post.ts`, `use-create-certification.ts`).
- 리스트 조회 API 파라미터는 page(0부터)/size/sort 의 서버 페이징(`core/types.ts` 의 `ServerPagination`)을 따른다.
- API 호출 함수는 아래 패턴처럼 `try/catch/finally`를 유지하고, agent가 이미 throw하면 다시 `throw error` 하지 마 (예: `hooks/agent-query/use-health-check.ts`).

```ts
const fetchSomething = async () => {
  try {
    setLoading(true);
    const response = await SomeAgent.getSomething();

    if (response.data) {
      setData(response.data);
    }

    if (response.error) {
      handleApiErrorToast(response.error);
    }
  } catch (error) {
    handleApiErrorToast(error);
  } finally {
    setLoading(false);
  }
};
```

## 라우팅 / 표시 규칙
- `router.push(\`/${locale}/signin\`)` 대신 `router.push('/signin')`를 사용해. locale redirect는 middleware가 처리해.
- 금액 표시는 `util/value-util.ts` 의 `formatNumberWithCommasSafely` 를 쓴다.
- 내가 준 규칙 외의 CSS나 패턴은 임의로 추가하지 말고, 기존 소스를 먼저 검증해서 따라.

## 모바일 화면 폭
- 시안은 390px 기준이지만 320 ~ 430px 폭(갤럭시는 대부분 360px)에서 그대로 보여야 한다. 화면 좌우 여백은 `px-5` 로 두고, 그 안은 고정 px 폭 대신 `w-full` · `flex-1` · `%` · `cqw` 로 채운다.
- 꼭 고정 폭으로 그려야 하는 그림은 더 좁은 화면에서 비율대로 줄인다 (예: `intro/page.tsx` 의 326px 소개 그림).
- iOS Safari 는 글자가 16px 보다 작은 입력칸에 포커스하면 화면을 확대하고 되돌리지 않는다. `globals.css` 가 iOS 에서만 입력칸을 16px 로 맞추므로 이 규칙을 지우지 마.
- `viewportFit: "cover"`(`app/[locale]/layout.tsx`)라 화면이 노치 · 홈 인디케이터 영역까지 쓴다. 좌우는 `(public)/layout.tsx` 의 `env(safe-area-inset-left/right)`, 아래는 하단 바의 `pb-safe` 로 비운다. 하단에 고정되는 요소를 새로 만들면 `pb-safe` 를 준다.

## 클라이언트 에러 로그 정책
- 전역 렌더링/JS 에러(`app/[locale]/error.tsx`, `components/global-error-listener.tsx`)는 프론트 내부 `/api/error-log`(route handler, console.error → Vercel/서버 로그)로만 보낸다. 노이즈 격리 + 백엔드 장애 시에도 기록 가능.
- 비즈니스 로직이 얽혀 백엔드 로그와 상관관계 분석이 필요한 오류는 백엔드에 수집 API 를 따로 만들어 보낸다 (아직 없음).
- `/api/error-log`는 파일이 `app/[locale]/api/` 밑에 있어서 middleware 307 리다이렉트로 `/ko/api/error-log`에 도달하는 구조다. fetch에 locale을 붙이지 마.

## 규칙 파일 관리
- 도메인 지식이 늘어나면 이 파일에 이어붙이지 말고 `.cursor/rules/<도메인>.mdc` (alwaysApply: false, 설명 기반 자동 첨부) 를 새로 만들고, `.claude/rules/<도메인>.md` 도 같이 만들어줘 (`paths` 로 해당 소스 경로 지정).
- 소스 수정으로 이 문서 내용과 실제 코드가 달라지면(구조·경로·규칙 변경 등), 그 작업에서 이 md도 함께 업데이트해줘.
- 이 md를 수정하면 Cursor용 `.cursor/rules/clrew-front-rule.mdc` 도 같은 내용으로 맞춰줘.
