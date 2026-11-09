---
paths:
  - "app/[locale]/(public)/races/**"
  - "app/[locale]/(public)/_components/**"
  - "app/[locale]/(public)/community/**"
  - "app/[locale]/(public)/my/**"
  - "components/layout/tab-bar.tsx"
  - "core/race/**"
---
# Race Detail Rule

이벤트 상세(`/races/[raceId]`)의 탭, 진입 경로, 스크롤 헤더, 하단 버튼 규칙이다.

## 탭과 진입 경로
- 탭은 `core/race/types.ts` 의 `RaceDetailTab` 이다. 정보 나눠요(`info`)가 기본이라 쿼리가 없고, 함께 달려요(`run`)는 `?tab=run` 이다.
- 처음 여는 탭은 진입 경로로 정한다 (Figma E1 설명 380:1519).
  - 홈 대회 목록 · 관심 이벤트 [커뮤니티 ›], 검색, 마이 관심 이벤트 → 정보 나눠요
  - 커뮤니티(E5) 더보기 → 누른 탭 (정보 나눠요 / 함께 달려요)
  - 홈 인증카드 캐러셀: 로그인 "내가 달린 대회의 인증카드"(H2, `feed.personalized`) → 함께 달려요, 비로그인 "함께 달린 러너들"(H1) → 정보 나눠요
  - 홈 "참여 중인 대회의 챌린지" 목록 줄(H2, `my-races-card.tsx`) → 함께 달려요. 시안에 클릭 동작이 없어 챌린지 맥락에 맞게 둔 예외다
- 하단 탭바는 들어온 하단 탭을 활성으로 유지한다 (772:42). 링크에 `from` 쿼리로 넘긴다: 커뮤니티 `from=community`, 마이 `from=my`. 홈은 기본값이라 붙이지 않는다.
- 페이지는 `parseTabBarItem(searchParams.get("from"))`(`components/layout/tab-bar.tsx`)로 `TabBar active` 를 정한다. 없거나 모르는 값은 홈이다.
- 이벤트 상세로 가는 링크를 새로 만들면 어느 하단 탭 화면에서 들어오는지 보고 `from` 을 붙인다.
- 탭을 바꿀 때는 `getRaceDetailTabHref`(`core/race/utils.ts`)로 `tab` 만 넣고 빼서 `from` 같은 다른 쿼리를 유지한다. 주소를 직접 조립하지 마.

## 스크롤 헤더 (E1-2)
- 탭 위 대회 정보 영역을 `useElementOutOfView` 로 보고, 다 지나가면(= 탭이 헤더에 닿으면) NavBar 제목을 "이벤트 상세"에서 대회명으로 바꾼다.
- 탭과 정보 영역 사이 간격은 탭의 margin 이 아니라 정보 영역의 padding 으로 둔다. 영역 끝이 곧 탭 위치여야 판단이 맞는다.
- 탭이 헤더 아래 붙은 상태에서 탭을 바꾸면 `useScrollTabContentToTop` 이 탭을 다시 헤더 바로 아래로 맞춰 새 탭 콘텐츠를 맨 위부터 보여 준다.

## 하단 버튼
- 정보 나눠요는 글쓰기 FAB(`CommunityWriteFab`, 56px), 함께 달려요는 인증 FAB(`ChallengeCertifyFab`)를 `TabBar` 의 `floatingAction` 으로 넘긴다. FAB 는 자리를 차지하지 않으므로 탭 콘텐츠 아래에 FAB 높이만큼 여백을 둔다.
- 참가 신청 · 관심 버튼 줄은 끝난 대회에서 그리지 않고, 관심 러너 줄(`RaceRunnerCount`)만 남긴다. 두 버튼 모두 비로그인이면 로그인 안내(V0)를 먼저 띄운다.
