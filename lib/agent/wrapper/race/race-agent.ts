import { RaceSearchParams, RaceUpdateRequest } from "@/core/race/types";
import {
  typeSafeDelete,
  typeSafeGet,
  typeSafePost,
  typeSafePut,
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

  // 관리자: 지난 대회까지 모두, 최근 대회부터
  getRacesForAdmin: (params: RaceSearchParams) =>
    typeSafeGet("/api/v1/admin/races", params),

  // 관리자: 고친 대회는 이후 클투 가져오기가 덮어쓰지 않는다
  updateRace: (raceId: number, body: RaceUpdateRequest) =>
    typeSafePut("/api/v1/admin/races/{raceId}", body, { raceId }),
};
