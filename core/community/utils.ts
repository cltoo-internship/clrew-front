import { CommunityScope } from "@/core/community/types";
import { MyProfile } from "@/core/member/types";

export const isSameScope = (a: CommunityScope, b: CommunityScope) =>
  a.kind === b.kind &&
  (a.kind !== "RACE" || (b.kind === "RACE" && a.raceId === b.raceId));

// 정보 나눠요는 관심 이벤트가 있으면 관심 이벤트, 없으면 전체. 함께 달려요는 늘 전체
export const getDefaultInfoScope = (hasBookmarks: boolean): CommunityScope =>
  hasBookmarks ? { kind: "BOOKMARKED" } : { kind: "ALL" };

// 세션에 남은 범위가 지금 고를 수 있는 목록에 없으면(로그인 전에 고른 대회, 관심 해제한 대회 등) 기본 범위를 쓴다.
// 그대로 두면 칩은 [전체 이벤트] 로 보이는데 피드는 그 대회로만 걸러진다
export const resolveScope = (
  stored: CommunityScope | null,
  options: { scope: CommunityScope }[],
  fallback: CommunityScope,
): CommunityScope =>
  stored && options.some(option => isSameScope(option.scope, stored))
    ? stored
    : fallback;

export const getScopeKey = (scope: CommunityScope) =>
  scope.kind === "RACE" ? `RACE:${scope.raceId}` : scope.kind;

// 개별 이벤트를 고르면 어느 이벤트인지 이미 알아서 이벤트 태그를 숨긴다
export const shouldShowEventTag = (scope: CommunityScope) =>
  scope.kind !== "RACE";

// 작성자는 지우기만, 남은 신고만 할 수 있다. 관리자는 남의 글도 관리자 API 로 지운다. 비로그인은 신고를 누르면 로그인을 띄운다
export const getCommunityContentPermission = (
  authorId: number,
  myProfile: Pick<MyProfile, "id" | "role"> | null,
) => {
  const isAuthor = myProfile?.id === authorId;
  const isAdmin = myProfile?.role === "ADMIN";

  return {
    canDelete: isAuthor || isAdmin,
    deleteAsAdmin: !isAuthor && isAdmin,
    canReport: !isAuthor,
  };
};
