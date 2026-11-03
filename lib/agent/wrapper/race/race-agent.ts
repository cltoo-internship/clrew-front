import { RaceSearchParams } from "@/core/race/types";
import { typeSafeGet, typeSafePost } from "@/lib/agent/type-safe-agent";
import { mockApi } from "@/lib/mock/mock-api";
import { RaceMock } from "@/lib/mock/mock-race";

/*
 * 대회 API. 목록·상세·관리자 가져오기는 clrew-api 에 연동됐고, 관심 대회 목록은 아직 mockApi 로 응답한다.
 * 연동 시 mockApi("get", path, ...) → typeSafeGet(path, params) 처럼 같은 path 로 바꾼다.
 */
export const RaceAgent = {
  getRaces: (params: RaceSearchParams) =>
    typeSafeGet("/api/v1/public/races", params),

  getRace: (raceId: number) =>
    typeSafeGet("/api/v1/public/races/{raceId}", { raceId }),

  getMyInterestRaces: () =>
    mockApi("get", "/api/v1/client/members/me/interest-races", () =>
      RaceMock.getMyInterestRaces(),
    ),

  // 관리자: 외부 출처(cltoo)에서 대회 목록을 받아 저장한다
  fetchRaces: () => typeSafePost("/api/v1/admin/races/fetch", undefined),
};
