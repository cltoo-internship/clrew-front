# clrew-front

clrew 프론트 (Next.js). 인증·대회·커뮤니티·챌린지가 clrew-api 와 연결돼 있다.
공통 기반은 API 에이전트(type-safe-agent)·에러 토스트·전역 에러 수집·i18n·디자인 토큰(Tailwind)·UI 프리미티브다.

Cursor 규칙(`.cursor/rules/*.mdc`)을 Claude Code가 읽도록 `.claude/rules/*.md` 로 복사해 둔다.

- `paths` 없는 `.md` 는 세션마다 항상 로드된다 (Cursor `alwaysApply: true` 와 같음).
- `paths` 가 있는 규칙은 해당 소스 경로를 건드릴 때 로드된다.
- `.md` 와 `.mdc` 는 같은 내용이어야 한다. `.mdc`를 바꾸면 짝 `.md`를, `.md`를 바꾸면 짝 `.mdc`를 반드시 같이 수정한다.

작업 완료 후 빌드(`bun run build`)·타입체크는 사용자가 한다. 에이전트는 빌드하지 말고 하라고만 안내한다.
