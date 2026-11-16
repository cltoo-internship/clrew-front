---
paths:
  - "core/challenge/**"
  - "components/challenge/**"
  - "app/[locale]/(public)/certify/**"
  - "app/[locale]/(public)/races/[raceId]/_components/challenge-*"
  - "app/[locale]/(public)/my/**"
  - "app/[locale]/(public)/community/**"
  - "hooks/agent-query/use-certif*"
  - "hooks/agent-query/use-challenge*"
  - "hooks/agent-query/use-my-*"
  - "hooks/agent-query/use-bookmarked-race-*"
  - "util/element-image-util.ts"
---
# Challenge Rule

대회일 기준 8주 커리큘럼 챌린지(인증, 함께 달려요, 응원)의 규칙이다. 타입은 `core/challenge/types.ts`, 판단 로직은 `core/challenge/utils.ts` 에 둔다.

## 정책 값은 응답에서 읽는다
- 달성 횟수 `requiredCount`, 주차 `weekNumber`, 마감 `certificationClosedAt`, 인증 가능 `certifiableToday` 를 프론트 상수로 두지 마.
- 8주 진행 바처럼 칸 수만 필요한 곳은 `CHALLENGE_WEEK_COUNT` 를 쓴다.
- 함께 달려요 탭의 상태는 `getChallengePhase`, `getCertifyButtonState` 로 판단한다. `currentWeek === null` 로 진행 여부를 판단하지 마. 시작 전과 종료 모두 null 이다.
- 진행 중인 주차 하나만 볼 때(커뮤니티 탭처럼 마감·시작 전 대회가 오지 않는 곳)는 `getCurrentWeekCertifyState(currentWeek)` 를 쓴다. 우선순위는 이번 주 성공 > 오늘 인증 > 인증 가능 > 인증 불가(`NOT_CERTIFIABLE`)다.
- 8주차(D-6 ~ 대회 당일)도 다른 주차처럼 기간 안 아무 날이나 인증한다. 횟수는 `requiredCount`(8주차는 1번)를 따르고, "대회 당일만" 같은 주차별 예외를 프론트에 두지 마.
- 오늘 인증 인원 수는 `todayCertifiedCount` 로 그린다. `todayCertifiedMembers` 는 최근 인증 순 4명까지라 길이로 세지 마. 탈퇴 회원은 `memberName` 이 없어 `AvatarStack` 이 "?" 로 그린다.
- `startDate` 처럼 시간이 없는 값은 `new Date` 로 바꾸지 말고 `dateToYmdStr(now)` 와 문자열로 비교한다. UTC 자정으로 읽혀 하루 경계가 어긋난다.

## DB 에 저장되는 값은 바꾸지 않는다
- `stickerKey` 이름과 템플릿별 `colorIndex` 순서를 바꾸면 이미 저장된 카드가 달라진다. `core/challenge/stickers.ts`, 템플릿 파일의 색 순서를 그대로 유지해.
- 템플릿은 `PHOTO`, `BASIC`(2색), `CHARACTER_1`(2), `CHARACTER_2`(2), `CHARACTER_COLOR`(7)다. `LIGHTNING`·`BIB` 는 서버 enum 에서 지워졌다. 색 수 `CertificationTemplateTypes[*].colorCount` 는 서버 `CertificationTemplate.colorCount` 와 같아야 한다.
- `CHARACTER_COLOR` 의 `colorIndex`: 0 러닝·옐로, 1 인사·블루, 2 대화·함께, 3 자연·트레일, 4 숫자강조·오렌지, 5 기록증, 6 말풍선. 0~3 은 `character-color-template.tsx` 의 `SCENES` 순서, 4~6 은 같은 파일의 `switch` 다.
- 서버 카드 검증: `PHOTO` 는 `image` 필수, `colorIndex` null, `record` 필수. 템플릿은 `image` 없음, `record` null, `stickers` 빈 배열, `colorIndex` 는 범위 안. 요청은 `toCertificationPayload` 로 만든다.
- 스티커는 사진 카드에만 있고 최대 3개(`MAX_CARD_STICKERS`, 서버 `@Size(max = 3)` 와 같다), 기록 스티커는 1개 필수이며 삭제할 수 없다.

## 카드 렌더링
- 비율은 저장값이 아니라 그릴 때 넘기는 값이다. `<CertificationCard ratio="STORY" />` 는 9:16, `ratio="FEED"` 는 4:5.
- 카드 안 크기는 시안 카드 너비 243px 기준 `px ÷ 243 × 100` 을 cqw 로 쓴다. 카드는 컨테이너 쿼리라 너비를 바깥 요소나 `className` 으로 꼭 정해 준다. 정하지 않으면 0×0 이 된다.
- 기록과 스티커의 `x` · `y` 는 9:16 기준 `%` 이고, 변환은 `translate(-50%, -50%) rotate(rotation) scale(scale)` 이다.
- `FEED` 사진 카드는 9:16 무대를 그대로 두고 가운데 4:5 만 보여 준다 (무대 높이 `142.22%`, top `-21.11%`). 4:5 에서 잘리지 않게 기록 기본 위치는 y 74, 안전 영역은 `FEED_SAFE_AREA` 다. `Together, CLRUNNERS!` 는 무대가 아니라 카드 위쪽에 고정한다.
- 시안의 샘플 값(5.20, 수진 등)을 코드에 넣지 마.
- 카드보다 넓게 그려 잘라 보여야 하는 그림(띠·바닥·큰 캐릭터)은 img 기본 `max-width: 100%` 에 줄어드므로 `max-w-none` 을 준다.

## 함께 달려요 · 커뮤니티 탭 데이터
- 이벤트 상세는 페이지(`races/[raceId]/page.tsx`)에서 `useChallenge(raceId, tab === "run")` 로 챌린지를 한 번 받아 함께 달려요 탭과 탭 바 인증 FAB(`TabBar` 의 `floatingAction`)에 같이 넘긴다. 탭 안에서 다시 부르지 마.
- 커뮤니티 탭(`/community`) 정보 나눠요는 `useCommunityFeed`(`GET /api/v1/public/community-posts`), 함께 달려요는 `useRaceChallenges`(`GET /api/v1/public/races/challenges`)를 쓴다. 둘 다 비로그인도 받는다. 함께 달려요 목록은 `currentWeek` 가 있는 대회만 그린다.
- 함께 달려요 "챌린지 선택"의 [참여중인 챌린지]는 응답 `participating`(한 번이라도 인증한 대회)으로 거른다. 관심 이벤트(race_bookmark)만 등록한 대회는 참여중이 아니다. 인증하면 그 대회가 관심 이벤트에도 자동으로 들어가므로, 관심 이벤트 목록으로 참여 여부를 가리지 마.
- 범위 시트("이벤트 선택", "챌린지 선택")의 개별 이벤트는 관심 이벤트, 참여중인 챌린지만 올린다. 둘 다 없으면(비로그인 포함) [전체 이벤트]/[전체 챌린지] 하나만 둔다. 다가오는 대회나 진행 중인 챌린지 전체로 목록을 채우지 마.

## 응원
- 낙관적으로 먼저 바꾸지 말고 서버 성공 후 `applyReactionToggle` 로 반영한다. 응원 인원 `reactorCount` 는 회원 수라 내 첫 응원과 마지막 취소에서만 변한다.
- 응원 취소 API 는 204 로 본문 없이 응답한다. 응답은 `statusFlag` 로 확인한다.

## 이미지 저장
- 저장과 공유는 `useElementImageShare` → `createElementImageBlob` 을 쓴다. 카드 안 `<img>` 를 먼저 읽어 보고 못 읽으면 실패로 처리한다. html-to-image 는 읽기 실패를 조용히 빈 이미지로 넘기기 때문이다.
- `cacheBust` 는 presigned URL 서명을 깨뜨리므로 쓰지 마. presigned URL 은 10분 뒤 만료된다.
