---
paths:
  - "core/challenge/**"
  - "components/challenge/**"
  - "app/[locale]/(public)/certify/**"
  - "app/[locale]/(public)/races/[raceId]/_components/challenge-*"
  - "app/[locale]/(public)/my/**"
  - "hooks/agent-query/use-certif*"
  - "hooks/agent-query/use-challenge*"
  - "hooks/agent-query/use-my-*"
  - "util/element-image-util.ts"
---
# Challenge Rule

대회일 기준 8주 커리큘럼 챌린지(인증, 함께 달려요, 응원)의 규칙이다. 타입은 `core/challenge/types.ts`, 판단 로직은 `core/challenge/utils.ts` 에 둔다.

## 정책 값은 응답에서 읽는다
- 달성 횟수 `requiredCount`, 주차 `weekNumber`, 마감 `certificationClosedAt`, 인증 가능 `certifiableToday` 를 프론트 상수로 두지 마.
- 8주 진행 바처럼 칸 수만 필요한 곳은 `CHALLENGE_WEEK_COUNT` 를 쓴다.
- 함께 달려요 탭의 상태는 `getChallengePhase`, `getCertifyButtonState` 로 판단한다. `currentWeek === null` 로 진행 여부를 판단하지 마. 시작 전과 종료 모두 null 이다.
- `startDate` 처럼 시간이 없는 값은 `new Date` 로 바꾸지 말고 `dateToYmdStr(now)` 와 문자열로 비교한다. UTC 자정으로 읽혀 하루 경계가 어긋난다.

## DB 에 저장되는 값은 바꾸지 않는다
- `stickerKey` 이름과 템플릿별 `colorIndex` 순서를 바꾸면 이미 저장된 카드가 달라진다. `core/challenge/stickers.ts`, 템플릿 파일의 색 순서를 그대로 유지해.
- 서버 카드 검증: `PHOTO` 는 `image` 필수, `colorIndex` null, `record` 필수. 템플릿은 `image` 없음, `record` null, `stickers` 빈 배열, `colorIndex` 는 범위 안. 요청은 `toCertificationPayload` 로 만든다.
- 스티커는 사진 카드에만 있고 최대 10개, 기록 스티커는 1개 필수이며 삭제할 수 없다.

## 카드 렌더링
- 비율은 저장값이 아니라 그릴 때 넘기는 값이다. `<CertificationCard ratio="STORY" />` 는 9:16, `ratio="FEED"` 는 4:5.
- 카드 안 크기는 시안 카드 너비 243px 기준 `px ÷ 243 × 100` 을 cqw 로 쓴다. 카드는 컨테이너 쿼리라 너비를 바깥 요소나 `className` 으로 꼭 정해 준다. 정하지 않으면 0×0 이 된다.
- 기록과 스티커의 `x` · `y` 는 9:16 기준 `%` 이고, 변환은 `translate(-50%, -50%) rotate(rotation) scale(scale)` 이다.
- `FEED` 사진 카드는 9:16 무대를 그대로 두고 가운데 4:5 만 보여 준다 (무대 높이 `142.22%`, top `-21.11%`). 4:5 에서 잘리지 않게 기록 기본 위치는 y 74, 안전 영역은 `FEED_SAFE_AREA` 다. `Together, CLRUNNERS!` 는 무대가 아니라 카드 위쪽에 고정한다.
- 시안의 샘플 값(5.20, 수진 등)을 코드에 넣지 마.

## 응원
- 낙관적으로 먼저 바꾸지 말고 서버 성공 후 `applyReactionToggle` 로 반영한다. 응원 인원 `reactorCount` 는 회원 수라 내 첫 응원과 마지막 취소에서만 변한다.
- 응원 취소 API 는 204 로 본문 없이 응답한다. 응답은 `statusFlag` 로 확인한다.

## 이미지 저장
- 저장과 공유는 `useElementImageShare` → `createElementImageBlob` 을 쓴다. 카드 안 `<img>` 를 먼저 읽어 보고 못 읽으면 실패로 처리한다. html-to-image 는 읽기 실패를 조용히 빈 이미지로 넘기기 때문이다.
- `cacheBust` 는 presigned URL 서명을 깨뜨리므로 쓰지 마. presigned URL 은 10분 뒤 만료된다.
