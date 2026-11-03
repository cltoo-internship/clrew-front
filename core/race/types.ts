import { ServerPagination } from "@/core/types";
import { components } from "@/public/generated/types/api";

export type RaceSummary = components["schemas"]["RaceSummaryResponse"];

export type RaceDetail = components["schemas"]["RaceDetailResponse"];

// keyword 는 대회명·장소 부분 일치. 오늘 이후 열리는 대회만 가까운 순으로 온다
export interface RaceSearchParams extends Partial<ServerPagination> {
  keyword?: string;
}

// 종료된 대회도 포함하고 뒤에 둔다
export type MyBookmarkedRace =
  components["schemas"]["MyBookmarkedRaceResponse"];

// 관리자 대회 가져오기(POST /api/v1/admin/races/fetch) 결과. failedCount 는 저장에 실패한 대회 수
export type RaceFetchResponse = components["schemas"]["RaceFetchResponse"];
