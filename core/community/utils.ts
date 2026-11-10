import { CommunityScope } from "@/core/community/types";

export const isSameScope = (a: CommunityScope, b: CommunityScope) =>
  a.kind === b.kind &&
  (a.kind !== "RACE" || (b.kind === "RACE" && a.raceId === b.raceId));

// 정보 나눠요는 관심 이벤트가 있으면 관심 이벤트, 없으면 전체. 함께 달려요는 늘 전체
export const getDefaultInfoScope = (hasBookmarks: boolean): CommunityScope =>
  hasBookmarks ? { kind: "BOOKMARKED" } : { kind: "ALL" };

export const getScopeKey = (scope: CommunityScope) =>
  scope.kind === "RACE" ? `RACE:${scope.raceId}` : scope.kind;

// 개별 이벤트를 고르면 어느 이벤트인지 이미 알아서 이벤트 태그를 숨긴다
export const shouldShowEventTag = (scope: CommunityScope) =>
  scope.kind !== "RACE";
