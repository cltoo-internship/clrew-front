import { RaceSearchParams } from "@/core/race/types";
import {
  typeSafeDelete,
  typeSafeGet,
  typeSafePost,
} from "@/lib/agent/type-safe-agent";

export const RaceAgent = {
  getUpcomingRaces: (params: RaceSearchParams) =>
    typeSafeGet("/api/v1/public/races", params),

  getRaceDetail: (raceId: number) =>
    typeSafeGet("/api/v1/public/races/{raceId}", { raceId }),

  getMyBookmarkedRaces: () =>
    typeSafeGet("/api/v1/client/members/me/race-bookmarks"),

  bookmarkRace: (raceId: number) =>
    typeSafePost(
      "/api/v1/client/members/me/race-bookmarks/{raceId}",
      undefined,
      { raceId },
    ),

  unbookmarkRace: (raceId: number) =>
    typeSafeDelete("/api/v1/client/members/me/race-bookmarks/{raceId}", {
      raceId,
    }),

  // 관리자: 외부 출처(cltoo)에서 대회 목록을 받아 저장한다
  fetchAndSaveRaces: () => typeSafePost("/api/v1/admin/races/fetch", undefined),
};
