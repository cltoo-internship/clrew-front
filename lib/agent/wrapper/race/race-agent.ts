import { RaceSearchParams } from "@/core/race/types";
import { mockApi } from "@/lib/mock/mock-api";
import { RaceMock } from "@/lib/mock/mock-race";

/*
 * 대회 API. 백엔드가 없어 mockApi 로 응답한다.
 * 연동 시 mockApi("get", path, ...) → typeSafeGet(path, params) 처럼 같은 path 로 바꾼다.
 */
export const RaceAgent = {
  getRaces: (params: RaceSearchParams) =>
    mockApi("get", "/api/v1/public/races", () => RaceMock.getRaces(params)),

  getRace: (raceId: number) =>
    mockApi("get", "/api/v1/public/races/{raceId}", () =>
      RaceMock.getRace(raceId),
    ),

  addInterest: (raceId: number) =>
    mockApi("post", "/api/v1/client/races/{raceId}/interests/me", () =>
      RaceMock.addInterest(raceId),
    ),

  removeInterest: (raceId: number) =>
    mockApi("delete", "/api/v1/client/races/{raceId}/interests/me", () =>
      RaceMock.removeInterest(raceId),
    ),

  leaveRace: (raceId: number) =>
    mockApi("delete", "/api/v1/client/races/{raceId}/members/me", () =>
      RaceMock.leaveRace(raceId),
    ),

  getMyInterestRaces: () =>
    mockApi("get", "/api/v1/client/members/me/interest-races", () =>
      RaceMock.getMyInterestRaces(),
    ),
};
