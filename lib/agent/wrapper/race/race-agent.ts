import { RaceSearchParams } from "@/core/race/types";
import { typeSafeGet, typeSafePost } from "@/lib/agent/type-safe-agent";

export const RaceAgent = {
  getRaces: (params: RaceSearchParams) =>
    typeSafeGet("/api/v1/public/races", params),

  getRace: (raceId: number) =>
    typeSafeGet("/api/v1/public/races/{raceId}", { raceId }),

  getMyRaceInterests: () =>
    typeSafeGet("/api/v1/client/members/me/race-interests"),

  // 관리자: 외부 출처(cltoo)에서 대회 목록을 받아 저장한다
  fetchRaces: () => typeSafePost("/api/v1/admin/races/fetch", undefined),
};
